import * as tmrm from 'azure-pipelines-task-lib/mock-run';
import * as path from 'path';

// Setup mock
const tmr = new tmrm.TaskMockRunner(path.join(__dirname, '..', 'usetaskfile.js'));

// Setup task inputs
tmr.setInput('version', '3.x');
tmr.setInput('checkLatest', 'false');

// // Mock findLocalToolVersions - return available versions
// tmr.registerMock('azure-pipelines-tool-lib/tool', {
//     findLocalToolVersions: (toolName: string, architecture: string) => {
//         console.log(`Mock: findLocalToolVersions called with toolName=${toolName}, arch=${architecture}`);
//         return ['1.0.0', '1.2.0', '1.3.0'];
//     },
//     evaluateVersions: (availableVersions: string[], versionSpec: string) => {
//         console.log(`Mock: evaluateVersions called with versions=${availableVersions.join(',')}, spec=${versionSpec}`);
//         // Simple matching - find exact match
//         if (availableVersions.includes(versionSpec)) {
//             return versionSpec;
//         }
//         return undefined;
//     },
//     findLocalTool: (toolName: string, version: string, architecture: string) => {
//         console.log(`Mock: findLocalTool called with toolName=${toolName}, version=${version}, arch=${architecture}`);
//         // Return a mock cached tool path
//         return path.join(process.env['AGENT_TOOLSDIRECTORY']!, toolName, version, architecture);
//     },
//     prependPath: (toolPath: string) => {
//         console.log(`Mock: prependPath called with path=${toolPath}`);
//     },
// });

// Run the task
tmr.run();
