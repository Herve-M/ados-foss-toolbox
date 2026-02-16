import * as path from 'path';
import * as tl from 'azure-pipelines-task-lib/task';
import * as tr from 'azure-pipelines-task-lib/toolrunner';
import * as ctx from './common/context';

async function run() {
    const extContext = await ctx.getExtensionContext(tl.resolve(__dirname));

    const toolRunOptions: tr.IExecOptions = {
        cwd: extContext.Settings.WorkingDirectoryPath == null ? 
            extContext.Environment.RepositoryPath : extContext.Settings.WorkingDirectoryPath
    };

    const toolPath: string = tl.which(extContext.Settings.BinaryName, true);
    let tool:tr.ToolRunner = tl
        .tool(toolPath)
        ;

    if(extContext.Environment.IsDebug){
        tl.debug(`Executing Task tool at: ${toolPath}`);
        tl.debug(`Working directory: ${toolRunOptions.cwd}`);

        await tl
            .tool(toolPath)
            .line("--version")
            .execAsync(toolRunOptions);

        await tl
            .tool(toolPath)
            .line("--list-all")
            .execAsync({
                cwd: extContext.Settings.TaskfilePath ? path.dirname(extContext.Settings.TaskfilePath) : toolRunOptions.cwd,
                failOnStdErr: false,
                ignoreReturnCode: true
            } as tr.IExecOptions);
    }

    // General options
    if(extContext.Settings.TaskfilePath){
        tool = tool
            .arg(["--taskfile", extContext.Settings.TaskfilePath]);
    }
    if(extContext.Settings.Command){
        tool = tool
            .line(extContext.Settings.Command);
    }

    // Execution Control options
    if(extContext.Settings.FailFast){
        tool = tool
            .arg("--failfast");
    }
    if(extContext.Settings.Force){
        tool = tool
            .arg("--force");
    }
    if(extContext.Settings.Parallel){
        tool = tool
            .arg("--parallel");
    }
    if(extContext.Settings.Concurrency > 0) {
        tool = tool
            .arg(["--concurrency", extContext.Settings.Concurrency.toString()]);
    }  
    if(extContext.Settings.ExitCode){
        tool = tool
            .arg("--exitcode");
    }

    const runReturnCode = await tool
        .argIf(extContext.Environment.IsDebug === true, '--verbose')
        .arg("--yes")
        .execAsync(toolRunOptions);

    if(runReturnCode !== 0){
        tl.setResult(tl.TaskResult.Failed, `Return code was: ${runReturnCode}`, true);
    } else {
        tl.setTaskVariable(ctx.Constants.Output_ToolPath, toolPath, false);
        tl.setTaskVariable(ctx.Constants.Output_ExitCode, runReturnCode.toString(), false);
        tl.setResult(tl.TaskResult.Succeeded, `Return code was: ${runReturnCode}`, true);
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