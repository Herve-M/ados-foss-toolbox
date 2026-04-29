import * as tl from 'azure-pipelines-task-lib/task';
import * as tr from 'azure-pipelines-task-lib/toolrunner';
import * as ctx from './common/context';

async function run() {
    const extContext = await ctx.getExtensionContext(tl.resolve(__dirname));

    const toolRunOptions: tr.IExecOptions = {
        cwd: extContext.Environment.RepositoryPath
    };

    const toolPath: string = tl.which(extContext.Settings.BinaryName, true);
    
    if (extContext.Environment.IsDebug) {
        tl.debug(`Executing oasdiff tool at: ${toolPath}`);
        tl.debug(`Working directory: ${toolRunOptions.cwd}`);
        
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

    // Execution flags options
    if (extContext.Settings.OutputFormat) {
        tool = tool.arg(['--format', extContext.Settings.OutputFormat]);
    }

    if (extContext.Settings.FailOnError) {
        switch (extContext.Settings.Command) {
            case 'breaking':
            case 'changelog':
                tool = tool.arg(['--fail-on', 'ERR']);
                break;
            case 'diff':
                tool = tool.arg('--fail-on-diff');
                break;
            default:
                tl.warning(`Unexpected command: ${extContext.Settings.Command}. The fail on error option may not work as expected.`);
        }
    }

    if (extContext.Settings.Command === 'diff' && extContext.Settings.ExcludeElements) {
        tool = tool.arg(['--exclude-elements', extContext.Settings.ExcludeElements]);
    }

    if (extContext.Settings.ExcludeExtensions) {
        tool = tool.arg(['--exclude-extensions', extContext.Settings.ExcludeExtensions]);
    }

    // Execute the tool
    //NOTE: using execSync instead of execAsync to avoid stream handling 
    const execSyncResult = tool.execSync(toolRunOptions);

    tl.setTaskVariable(ctx.Constants.Output_ToolPath, toolPath, false);
    tl.setTaskVariable(ctx.Constants.Output_ExitCode, execSyncResult.code.toString(), false);
    
    if (extContext.Settings.OutputFile) {
        tl.writeFile(extContext.Settings.OutputFile, execSyncResult.stdout, 'utf8');
        tl.setTaskVariable(ctx.Constants.Output_ReportPath, extContext.Settings.OutputFile, false);

        // Ease use of SARIF SAST Scans Tab (sariftools.scans)
        if(extContext.Settings.Command === 'breaking' && extContext.Settings.OutputFormat === 'sarif') {
            tl.writeFile(`${extContext.Environment.ArtifactStagingDirectory}/CodeAnalysisLogs/api-breaking.sarif`, execSyncResult.stdout, 'utf8');
        }
    }

    // Check exit code
    if (execSyncResult.code !== 0 && extContext.Settings.FailOnError) {
        tl.setResult(tl.TaskResult.Failed, `oasdiff exited with code: ${execSyncResult.code}`, true);
    } else {
        tl.setResult(tl.TaskResult.Succeeded, `oasdiff completed with exit code: ${execSyncResult.code}`, true);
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