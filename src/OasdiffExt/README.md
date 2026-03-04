# oasdiff Azure Pipelines Extension

This Azure Pipelines extension provides task automation around [oasdiff](https://github.com/oasdiff/oasdiff) - a command-line tool to detect breaking changes in OpenAPI specifications.

## Tasks

### UseOasdiff

Installs and caches the `oasdiff` CLI tool on the build agent.

**Inputs:**
- `version` (optional, default: `v3.x`) - Version specification (e.g., `v1.x`, `v1.2.3`)
- `checkLatest` (optional, default: `false`) - Always check for the latest available version

**Outputs:**
- `ToolPath` - Full path to the installed `oasdiff` binary
- `ToolVersion` - Version of the installed tool

### OasdiffCLI

Executes oasdiff commands to compare OpenAPI specifications.

**Inputs:**
- `command` (required) - Command to run (`diff` or `breaking`)
- `baseSpecPath` (required) - Path or URL to the base/old OpenAPI specification
- `revisionSpecPath` (required) - Path or URL to the revision/new OpenAPI specification
- `outputFormat` (optional, default: `yaml`) - Output format (`yaml`, `json`, `text`, `markdown`, `html`)
- `outputFile` (optional) - Path to write the report to
- `failOnDiff` (optional, default: `false`) - Exit with error code if differences detected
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
      baseSpecPath: 'openapi/old-spec.yaml'
      revisionSpecPath: 'openapi/new-spec.yaml'
      outputFormat: 'markdown'
      outputFile: '$(Build.ArtifactStagingDirectory)/breaking-changes.md'
      failOnDiff: true
```

## License

See [LICENSE](LICENSE) file.
