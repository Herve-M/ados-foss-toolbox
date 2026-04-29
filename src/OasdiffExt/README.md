# oasdiff Azure Pipelines Extension

This Azure Pipelines extension provides task automation around [oasdiff](https://github.com/oasdiff/oasdiff) - a command-line tool to detect breaking changes in OpenAPI specifications.

## Tasks

### UseOasdiff

Installs and caches the `oasdiff` CLI tool and makes it available in `PATH`, using official [azure-pipelines-tool-lib/Tool Installers](https://github.com/microsoft/azure-pipelines-tool-lib/blob/master/docs/overview.md) to use agent tool cache efficiently.

**Inputs:**
- `version` (optional, default: `v3.x`) - Version specification (e.g., `v1.x`, `v1.2.3`)
- `checkLatest` (optional, default: `false`) - Always check for the latest available version

**Outputs:**
- `ToolPath` - Full path to the installed `oasdiff` binary
- `ToolVersion` - Version of the installed tool

### OasdiffCLI

Executes oasdiff commands to compare OpenAPI specifications.

**Inputs:**
- `command` (required) - Command to run (`diff`, `breaking`, `changelog`)
- `baseSpecPath` (required) - Path or URL to the base/old OpenAPI specification
- `revisionSpecPath` (required) - Path or URL to the revision/new OpenAPI specification
- `outputFormat` (optional, default: `yaml`) - Output format (`html`, `json`, `junit`, `markdown`, `markup`, `singleline`, `text`, `yaml`, `sarif`)
- `outputFile` (optional) - Path to write the report to
- `failOnError` (optional, default: `false`) - Exit with error code if differences detected
- `excludeElements` (optional) - Comma-separated list of elements to exclude from the diff

**Outputs:**
- `ToolPath` - Path to the `oasdiff` binary used
- `ExitCode` - Exit code from the command execution
- `ReportPath` - Path to the generated report (if `outputFile` specified)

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
      failOnDiff: true
```

## License

See [LICENSE](LICENSE) file.

## Reference

- https://www.oasdiff.com/

## Attribution

> Task and associated names/logos are trademarks or property of their respective owners.  
This Azure DevOps extension is an independent integration; see https://www.oasdiff.com/ for the upstream project.
