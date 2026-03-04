import * as path from 'path';
import * as tl from 'azure-pipelines-task-lib/task';
import * as tr from 'azure-pipelines-task-lib/toolrunner';
import * as ctx from './common/context';

async function run() {
    try {
        const extContext = await ctx.getExtensionContext(tl.resolve(__dirname));

        const toolRunOptions: tr.IExecOptions = {
            cwd: extContext.Environment.RepositoryPath
        };

        // Locate the oasdiff binary
        const toolPath: string = tl.which(extContext.Settings.BinaryName, true);
        
        if (extContext.Environment.IsDebug) {
            tl.debug(`Executing oasdiff tool at: ${toolPath}`);
            tl.debug(`Working directory: ${toolRunOptions.cwd}`);
            tl.debug(`Command: ${extContext.Settings.Command}`);
            tl.debug(`Base spec: ${extContext.Settings.BaseSpecPath}`);
            tl.debug(`Revision spec: ${extContext.Settings.RevisionSpecPath}`);
            
            // Show version info when debugging
            await tl
                .tool(toolPath)
                .line("--version")
                .execAsync(toolRunOptions);
        }

        // Build the CLI command
        let tool: tr.ToolRunner = tl
            .tool(toolPath)
            .arg(extContext.Settings.Command)
            .arg(extContext.Settings.BaseSpecPath)
            .arg(extContext.Settings.RevisionSpecPath);

        // Add format option
        if (extContext.Settings.OutputFormat) {
            tool = tool.arg(['--format', extContext.Settings.OutputFormat]);
        }

        // Add output file option
        if (extContext.Settings.OutputFile) {
            tool = tool.arg(['--output-file', extContext.Settings.OutputFile]);
        }

        // Add fail-on-diff flag
        if (extContext.Settings.FailOnDiff) {
            tool = tool.arg('--fail-on-diff');
        }

        // Add exclude elements option
        if (extContext.Settings.ExcludeElements) {
            tool = tool.arg(['--exclude-elements', extContext.Settings.ExcludeElements]);
        }

        // Log the command being executed
        if (extContext.Environment.IsDebug) {
            tl.debug(`CLI invocation: ${extContext.Settings.BinaryName} ${extContext.Settings.Command} ${extContext.Settings.BaseSpecPath} ${extContext.Settings.RevisionSpecPath}`);
        }

        // Execute the tool
        const runReturnCode = await tool.execAsync(toolRunOptions);

        // Set output variables
        tl.setTaskVariable(ctx.Constants.Output_ToolPath, toolPath, false);
        tl.setTaskVariable(ctx.Constants.Output_ExitCode, runReturnCode.toString(), false);
        
        if (extContext.Settings.OutputFile) {
            tl.setTaskVariable(ctx.Constants.Output_ReportPath, extContext.Settings.OutputFile, false);
        }

        // Check exit code
        if (runReturnCode !== 0 && extContext.Settings.FailOnDiff) {
            tl.setResult(tl.TaskResult.Failed, `oasdiff exited with code: ${runReturnCode}`, true);
        } else {
            tl.setResult(tl.TaskResult.Succeeded, `oasdiff completed with exit code: ${runReturnCode}`, true);
        }
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        tl.setResult(tl.TaskResult.Failed, message, true);
    }
}

run();
