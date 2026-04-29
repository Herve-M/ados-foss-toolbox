# oasdiff Azure Pipelines Extension

This Azure Pipelines extension provides tasks for [oasdiff](https://github.com/oasdiff/oasdiff):

- `UseOasdiff`: Install `oasdiff` on the agent.
- `OasdiffCLI`: Run oasdiff commands

## Disclaimer

> [!WARNING]
>
> - ⚠️ The project is still under development.
> - ⚠️ Expect breaking changes until v1.

## Tasks

### UseOasdiff

Installs and caches the `oasdiff` CLI tool and makes it available in `PATH`, using official [azure-pipelines-tool-lib/Tool Installers](https://github.com/microsoft/azure-pipelines-tool-lib/blob/master/docs/overview.md) to use agent tool cache efficiently.

Tool cache path for this extension: 
- Windows: `C:\hostedtoolcache\windows\Oasdiff\{version}\{arch}`
- Ubuntu: `/opt/hostedtoolcache/Oasdiff/{version}/{arch}`
- macOS: `/Users/runner/hostedtoolcache/Oasdiff/{version}/{arch}`

Parameters:

- `gitHubConnection` (string): Service connection for GitHub
- `version` (optional, default: `v1.x`) - Version specification (e.g., `v1.x`, `v1.2.3`)
- `checkLatest` (optional, default: `false`) - Always check for the latest available version

Outputs:
- `ToolPath` - Full path to the installed `oasdiff` binary
- `ToolVersion` - Version of the installed tool

### OasdiffCLI

Executes oasdiff command around an/multiple OpenAPI specifications.

Parameters:
- `command` (required) - Command to run (`diff`, `breaking`, `changelog`)
- `baseSpecPath` (required) - Path or URL to the base/old OpenAPI specification
- `revisionSpecPath` (required) - Path or URL to the revision/new OpenAPI specification
- `outputFormat` (optional, default: `yaml`) - Output format (`html`, `json`, `junit`, `markdown`, `markup`, `singleline`, `text`, `yaml`, `sarif`)
- `outputFile` (optional) - Path to write the report to
- `failOnError` (optional, default: `false`) - Exit with error code if differences detected
- `excludeElements` (optional) - Comma-separated list of elements to exclude from the diff

Outputs:
- `ToolPath` - Path to the `oasdiff` binary used
- `ExitCode` - Exit code from the command execution
- `ReportPath` - Path to the generated report (if `outputFile` specified)

#### Exposed cli parameters

| Flag                         | `breaking` | `diff` | `changelog` | `exposed`            |
| ---------------------------- | ---------- | ------ | ----------- | -------------------- |
| `--allow-external-refs`      | ✅          | ✅      | ✅           | ❌                    |
| `--attributes`               | ✅          | ❌      | ✅           | ❌                    |
| `--case-insensitive-headers` | ✅          | ✅      | ✅           | ❌                    |
| `--color`                    | ✅          | ❌      | ✅           | ❌                    |
| `--composed`                 | ✅          | ✅      | ✅           | ❌                    |
| `--deprecation-days-beta`    | ✅          | ❌      | ✅           | ❌                    |
| `--deprecation-days-stable`  | ✅          | ❌      | ✅           | ❌                    |
| `--err-ignore`               | ✅          | ❌      | ✅           | ❌                    |
| `--exclude-elements`         | ❌          | ✅      | ❌           | ✅                    |
| `--exclude-extensions`       | ✅          | ✅      | ✅           | ✅                    |
| `--fail-on`                  | ✅          | ❌      | ✅           | ✅                    |
| `--fail-on-diff`             | ❌          | ✅      | ❌           | ✅ (as `failOnError`) |
| `--filter-extension`         | ✅          | ✅      | ✅           | ❌                    |
| `--flatten-allof`            | ✅          | ✅      | ✅           | ❌                    |
| `--flatten-params`           | ✅          | ✅      | ✅           | ❌                    |
| `--format`                   | ✅          | ✅      | ✅           | ✅                    |
| `--help`                     | ✅          | ✅      | ✅           | ❌                    |
| `--include-path-params`      | ✅          | ✅      | ✅           | ❌                    |
| `--lang`                     | ✅          | ❌      | ✅           | ❌                    |
| `--level`                    | ❌          | ❌      | ✅           | ❌                    |
| `--match-path`               | ✅          | ✅      | ✅           | ❌                    |
| `--prefix-base`              | ✅          | ✅      | ✅           | ❌                    |
| `--prefix-revision`          | ✅          | ✅      | ✅           | ❌                    |
| `--severity-levels`          | ✅          | ❌      | ✅           | ❌                    |
| `--strip-prefix-base`        | ✅          | ✅      | ✅           | ❌                    |
| `--strip-prefix-revision`    | ✅          | ✅      | ✅           | ❌                    |
| `--template`                 | ✅          | ❌      | ✅           | ❌                    |
| `--unmatch-path`             | ✅          | ✅      | ✅           | ❌                    |
| `--warn-ignore`              | ✅          | ❌      | ✅           | ❌                    |

## Usage Example

```yaml
trigger:
  - main

pool:
  vmImage: 'ubuntu-latest'

steps:
  - task: UseOasdiff@0
    inputs:
      version: 'v1.x'
      checkLatest: false

  - task: OasdiffCLI@0
    inputs:
      command: 'breaking'
      baseSpecPath: 'https://prod.mydomain.com/spec.yaml'
      revisionSpecPath: 'build/openapi/v1.0.yaml'
      outputFormat: 'markdown'
      outputFile: '$(Build.ArtifactStagingDirectory)/breaking-changes.md'
      failOnError: true
```

## License

See [LICENSE](LICENSE) file.

## Reference

- https://www.oasdiff.com/

## Attribution

> Task and associated names/logos are trademarks or property of their respective owners.  
This Azure DevOps extension is an independent integration; see https://www.oasdiff.com/ for the upstream project.
