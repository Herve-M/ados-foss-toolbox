import * as tl from 'azure-pipelines-task-lib/task';
import * as os from 'os';
import * as fs from 'fs';
import * as semverExt from './semverExt';

export const Constants = {
    // Env.
    VarDebug: 'System.Debug',
    VarCollectionUri: 'System.CollectionUri',
    VarProjectId: 'System.TeamProjectId',
    VarRepositoryId: 'Build.Repository.ID',
    VarToolDirectory: 'Agent.ToolsDirectory',
    // Task input
    Input_GitHubConnection: 'gitHubConnection',
    Input_Version: 'version',
    Input_CheckLatest: 'checkLatest',
    // Task output
    Output_ToolPath: 'ToolPath',
    Output_ToolVersion: 'ToolVersion',
    // Task
    TaskToolName: 'Oasdiff',
    TaskGithubOwner: 'oasdiff',
    TaskGithubRepo: 'oasdiff',
} as const;


export interface IExtensionContext {
    readonly Environment: IEnvironment,
    readonly Task: ITask,
    readonly Settings: ISettings
}

export interface IEnvironment {
    readonly IsDebug: boolean
    readonly OsPlatform: string,
    readonly OsArchitecture: string,
    readonly CollectionUri: string,
    readonly TeamProjectId: string, 
    readonly RepositoryId: string,
    readonly ToolsDirectory: string,
}

export interface ISettings {
    readonly ToolName: string,
    readonly GithubOwner: string,
    readonly GithubRepo: string,
    readonly Version: string,
    readonly CleanedVersion: string,
    readonly CheckLatest: boolean,
    readonly GithubAccessToken: string,
}

export interface ITask {
    readonly Name: string,
    readonly IsPreview: boolean,
    readonly Version: string,

    GetUserAgent(): string;
}

export async function getExtensionContext(rootDir: string): Promise<IExtensionContext> {
    // Common
    const isDebug = tl.getVariable(Constants.VarDebug) == 'True';

    // Environment
    const baseURI = tl.getVariable(Constants.VarCollectionUri)!;
    const projectId = tl.getVariable(Constants.VarProjectId)!;
    const repositoryId = tl.getVariable(Constants.VarRepositoryId)!;
    const toolsDirectory = tl.getVariable(Constants.VarToolDirectory)!;

    // Settings
    const gitHubConnection = tl.getInput(Constants.Input_GitHubConnection, true)!;
    const versionInput = tl.getInput(Constants.Input_Version)!;
    const checkLatestInput = tl.getBoolInput(Constants.Input_CheckLatest) ?? true;
    const cleanedVersion = semverExt.cleanVersion(versionInput);

    // Github auth.
    const githubEndpoint = tl.getEndpointAuthorization(gitHubConnection, true);

    if(isDebug){
        console.dir(githubEndpoint);
    }
    
    //NOTE: ADO task-lib protect secret's string and make octokit/auth-token helper throw error while checking if it is string type
    const accessToken: string = (() => {
        switch (githubEndpoint?.scheme) {
            //TODO: see how re-use other kind of scheme from ADO Ms ms-vss-endpoint extension
            // case 'OAuth2': // "github"
            // case 'InstallationToken': // "githubapp"      
            //     accessToken = githubEndpoint.parameters['AccessToken'];
            //     tl.debug(`GitHub connection access token obtained with scheme ${githubEndpoint.scheme}`);
            //     break;
            case 'Token':  // PAT
                tl.debug(`GitHub connection PAT obtained with scheme ${githubEndpoint.scheme}`);
                return tl.getEndpointAuthorizationParameterRequired(gitHubConnection, 'AccessToken');
        default:
            tl.debug(`GitHub connection scheme ${githubEndpoint?.scheme} is not recognized & supported. Please use Token scheme.`);
            console.dir(githubEndpoint);
            throw new Error(`GitHub connection scheme ${githubEndpoint?.scheme} is not recognized. Please use Token scheme.`);    
        }
    })();

    return {
        Environment: {
            IsDebug: isDebug,
            OsPlatform: os.platform(),
            OsArchitecture: os.arch(),
            CollectionUri: baseURI,
            TeamProjectId: projectId,
            RepositoryId: repositoryId,
            ToolsDirectory: toolsDirectory,
        } as const,
        Task: getTaskInformation(rootDir),
        Settings: {
            ToolName: Constants.TaskToolName,
            GithubOwner: Constants.TaskGithubOwner,
            GithubRepo: Constants.TaskGithubRepo,
            Version: versionInput,
            CleanedVersion: cleanedVersion,
            CheckLatest: checkLatestInput,
            GithubAccessToken: accessToken,
        } as const
    } as const;
}

interface TaskJson {
    name: string;
    preview: boolean;
    version: {
        Major: number;
        Minor: number;
        Patch: number;
    };
}

function getTaskInformation(rootDir: string): ITask {
    const taskJsonPath = tl.resolve(rootDir, 'task.json');
    const taskJsonContent = fs.readFileSync(taskJsonPath, 'utf8');
    const taskJson = JSON.parse(taskJsonContent) as TaskJson;

    return {
        Name: taskJson.name,
        IsPreview: taskJson.preview,
        Version: `${taskJson.version.Major}.${taskJson.version.Minor}.${taskJson.version.Patch}`,

        GetUserAgent(): string {
            return `herve-m.ado-${this.Name}@${this.Version}`;
        }
    } as const;
}
