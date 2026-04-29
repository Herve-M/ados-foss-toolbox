import * as tl from 'azure-pipelines-task-lib/task';
import * as toolLib from 'azure-pipelines-tool-lib/tool';
import * as cm from './common/context';
import { Octokit } from "@octokit/rest";
import * as path from 'path';

async function run() {
    const extContext = await cm.getExtensionContext(tl.resolve(__dirname));

    let toolPath: string | undefined;
    let toolVersion: string | undefined;
    if (!extContext.Settings.CheckLatest) {
        const availableVersions = toolLib.findLocalToolVersions(extContext.Settings.ToolName, extContext.Environment.OsArchitecture);
        toolVersion = toolLib.evaluateVersions(
            availableVersions,
            extContext.Settings.CleanedVersion
        );

        if (toolVersion === undefined) {
            tl.warning(`Tool not found in cache, current available versions in cache (${extContext.Environment.OsArchitecture}): ${availableVersions.join(', ') || 'none'}`);
            tl.setResult(tl.TaskResult.Failed, `Tool not found in cache for version spec.: ${extContext.Settings.Version}|${extContext.Settings.CleanedVersion}`, true);
            return;
        }

        toolPath = toolLib.findLocalTool(
            extContext.Settings.ToolName,
            toolVersion,
            extContext.Environment.OsArchitecture
        );

        if (toolPath === undefined) {
            tl.warning(`Tool not found in cache, current available versions in cache (${extContext.Environment.OsArchitecture}): ${availableVersions.join(', ') || 'none'}`);
            tl.setResult(tl.TaskResult.Failed, `Tool not found in cache for version spec.: ${extContext.Settings.Version}|${extContext.Settings.CleanedVersion}`, true);
            return;
        }
    } else {
        let versionToGet: string | undefined;

        const githubClient = new Octokit({
            userAgent: extContext.Task.GetUserAgent(),
            auth: extContext.Settings.GithubAccessToken
        });

        // Resolve the version to get
        if (toolLib.isExplicitVersion(extContext.Settings.Version)) {
            // User provided an explicit version i.e. v1.2.3
            versionToGet = extContext.Settings.CleanedVersion;
            tl.debug(`Explicit version spec.: ${versionToGet}`);
        } else {
            // User provided a version range i.e. v0.x
            let page = 1;
            let foundMatch = false;

            while (!foundMatch) {
                const releases = await githubClient.rest.repos.listReleases({
                    owner: extContext.Settings.GithubOwner,
                    repo: extContext.Settings.GithubRepo,
                    page: page
                });

                if (releases.data.length === 0) {
                    tl.warning(`No release data found from GitHub for ${extContext.Settings.GithubOwner}/${extContext.Settings.GithubRepo} (status code: ${releases.status})`);
                    break;
                }

                versionToGet = toolLib.evaluateVersions(
                    releases.data
                        .filter(r => !r.draft && !r.prerelease)
                        .map(r => toolLib.cleanVersion(r.tag_name)),
                    extContext.Settings.CleanedVersion
                );

                if (versionToGet) {
                    foundMatch = true;
                    tl.debug(`Evaluated version spec.: ${versionToGet} from ${extContext.Settings.CleanedVersion}`);
                } else {
                    page++;
                }

                if(page > 5) {
                    tl.debug(`Exceeded fair use page limit while searching for version matching ${extContext.Settings.CleanedVersion}`);
                    break; 
                }
            }
        }

        if (versionToGet === undefined) {
            tl.setResult(tl.TaskResult.Failed, `No matching version found for version spec.: ${extContext.Settings.Version}|${extContext.Settings.CleanedVersion}`, true);
            return;
        }

        // Check if latest is already installed/cached
        toolPath = toolLib.findLocalTool(
            extContext.Settings.ToolName,
            versionToGet,
            extContext.Environment.OsArchitecture
        );

        if (toolPath !== undefined) {
            tl.debug(`Tool version ${versionToGet} already cached at ${toolPath}`);
            toolVersion = versionToGet;
        } else {
            const releases = await githubClient.rest.repos.getReleaseByTag({
                owner: extContext.Settings.GithubOwner,
                repo: extContext.Settings.GithubRepo,
                tag: `v${versionToGet}` // GitHub releases are tagged with 'v' prefix
            });

            if(releases.data.assets.length === 0) {
                tl.setResult(tl.TaskResult.Failed, `No assets found for release v${versionToGet} (status code: ${releases.status})`, true);
                return;
            }

            // Download the asset matching the platform and architecture
            // Asset format: oasdiff_<version>_<platform>_<arch>.tar.gz
            // Examples:
            // "oasdiff_1.11.10_darwin_all.tar.gz"
            // "oasdiff_1.11.10_linux_amd64.tar.gz"
            // "oasdiff_1.11.10_linux_arm64.tar.gz"
            // "oasdiff_1.11.10_windows_amd64.tar.gz"
            // "oasdiff_1.11.10_windows_arm64.tar.gz"
            const platformMap: Record<string, Readonly<string>> = {
                'win32': 'windows',
                'darwin': 'darwin',
                'linux': 'linux',
                'freebsd': 'linux'  // fallback to linux for freebsd
            };
            const platformName = platformMap[extContext.Environment.OsPlatform] ?? extContext.Environment.OsPlatform;

            const architectureMap: Record<string, Readonly<string>> = {
                'x64': 'amd64',
                'arm64': 'arm64',
                'arm': 'arm',
                'ia32': '386',
                'riscv64': 'riscv64'
            };
            const architectureName = architectureMap[extContext.Environment.OsArchitecture] ?? extContext.Environment.OsArchitecture;

            // Build exact expected filename for precise matching
            const expectedFilename = `oasdiff_${versionToGet}_${platformName}_${architectureName}.tar.gz`;
            tl.debug(`Looking for asset: ${expectedFilename}`);
            
            let asset = releases.data.assets.find(a => a.name === expectedFilename);

            // For macOS, also try fallback to 'all' for universal binary if not found
            if (!asset && platformName === 'darwin') {
                const fallbackFilename = `oasdiff_${versionToGet}_darwin_all.tar.gz`;
                tl.debug(`Trying macOS universal binary fallback: ${fallbackFilename}`);
                asset = releases.data.assets.find(a => a.name === fallbackFilename);
            }

            if (!asset) {
                throw new Error(`No asset found for platform ${extContext.Environment.OsPlatform} and architecture ${extContext.Environment.OsArchitecture}`);
            }
            tl.debug(`Found asset: ${asset.name} (${asset.browser_download_url})`);

            const downloadPath = await toolLib.downloadTool(asset.browser_download_url, undefined, undefined);
            tl.debug(`Downloaded asset to: ${downloadPath}`);

            const tmpExtractPath = await toolLib.extractTar(downloadPath);
            tl.debug(`Extracted asset to: ${tmpExtractPath}`);

            const binaryNameMap: Record<string, string> = {
                'win32': 'oasdiff.exe',
                'darwin': 'oasdiff',
                'linux': 'oasdiff',
                'freebsd': 'oasdiff'
            };
            const binaryName = binaryNameMap[extContext.Environment.OsPlatform] ?? 'oasdiff';

            toolPath = await toolLib.cacheFile(
                path.join(tmpExtractPath, binaryName),
                binaryName,
                extContext.Settings.ToolName,
                versionToGet,
                extContext.Environment.OsArchitecture
            );

            toolVersion = versionToGet;
        }
    }

    if (toolPath !== undefined) {
        toolLib.prependPath(toolPath);
        tl.setTaskVariable(cm.Constants.Output_ToolPath, toolPath);
        tl.setTaskVariable(cm.Constants.Output_ToolVersion, toolVersion || '', false);
        tl.setResult(tl.TaskResult.Succeeded, `Oasdiff added to PATH: ${toolPath}`, true);
    } else {
        tl.debug(`No installed tool path found for ${extContext.Settings.ToolName}; skipping prependPath.`);
        tl.setResult(tl.TaskResult.Failed, `Couldn't find matching version for Oasdiff`, true);
    }
}

void run()
    .catch((error: unknown) => {
        if (error instanceof Error) {
            tl.error(error.message);
            tl.setResult(tl.TaskResult.Failed, error.message, true);
        } else {
            tl.setResult(tl.TaskResult.Failed, 'An unknown error occurred', true);
            console.dir(error);
        }
    });
