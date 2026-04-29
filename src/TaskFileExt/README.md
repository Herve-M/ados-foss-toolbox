# Task - The Modern Task Runner for Azure DevOps

This Azure Pipelines extension provides tasks for [task](https://taskfile.dev/):

- `UseTaskFile`: Install `task` on the agent.
- `TaskFileCLI`: Run one or more tasks from your `Taskfile.yml`.

## Disclaimer

> [!WARNING]
>
> - ⚠️ The project is still under development.
> - ⚠️ Expect breaking changes until v1.

## Quick usage example

```yaml
steps:
  - task: UseTaskFile@0
    name: setupTask
    inputs:
      gitHubConnection: 'my-service-connection-for-github'
      version: v3.x
      checkLatest: false
  - bash: >
      echo "Task version: $TASK_VERSION" "$TASK_PATH" --version "$TASK_PATH"
      build test
    env:
      TASK_PATH: $(setupTask.ToolPath)
      TASK_VERSION: $(setupTask.ToolVersion)
  - task: TaskFileCLI@0
    displayName: Run run build
    continueOnError: true
    inputs:
      taskfile: src/yourfolder/Taskfile.yml
      command: build
```

## Task reference

### `UseTaskFile`

Installs the `task` CLI and makes it available in `PATH`, using official [azure-pipelines-tool-lib/Tool Installers](https://github.com/microsoft/azure-pipelines-tool-lib/blob/master/docs/overview.md) to use agent tool cache efficiently.

Tool cache path for this extension: 
- Windows: `C:\hostedtoolcache\windows\TaskFile\{version}\{platform}`
- Ubuntu: `/opt/hostedtoolcache/TaskFile/{version}/platform}`
- MacOs: `/Users/runner/hostedtoolcache/TaskFile/{version}/platform}`

Parameters:

- `gitHubConnection` (string): Service connection for GitHub
- `version` (string, default: `v3.x`): Version spec to install (examples: `3.x`, `3.47.x`).
- `checkLatest` (boolean, default: `false`): Always query GitHub for the latest matching version.

Outputs:

- `ToolPath`: Installed tool path.
- `ToolVersion`: Installed tool version.

### `TaskFileCLI`

Runs one or more tasks using the installed `task` CLI, `--yes` is implied and set as default, `--verbose` if debug is enabled.

Parameters _(see [official cli reference](https://taskfile.dev/docs/reference/cli))_:

- `command` (string, required): One or more task names to run.
- `taskfile` (filePath): Custom path to a Taskfile.
- `workingDirectory` (filePath): Directory that contains `Taskfile.yml`.
- `failfast` (boolean, default: `false`): Stop dependency execution on first failure.
- `force` (boolean, default: `false`): Run even if task is up-to-date.
- `parallel` (boolean, default: `false`): Run multiple tasks in parallel.
- `concurrency` (int, default: `0`): Max number of concurrent tasks (`0` = unlimited).
- `exitcode` (boolean, default: `false`): Pass through failed command exit codes.

Outputs:

- `ToolPath`: Path to the `task` binary used.
- `ExitCode`: Exit code from task execution.

## Reference

- https://taskfile.dev/

## Attribution

> Task and associated names/logos are trademarks or property of their respective owners.  
This Azure DevOps extension is an independent integration; see https://taskfile.dev/ for the upstream project.

