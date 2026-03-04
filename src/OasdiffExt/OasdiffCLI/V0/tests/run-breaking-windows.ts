import path from 'path';
import * as mtr from 'azure-pipelines-task-lib/mock-toolrunner';
import * as ma from 'azure-pipelines-task-lib/mock-answer';
import * as tmrm from 'azure-pipelines-task-lib/mock-run';

const taskPath = path.join(__dirname, '..', 'oasdiffcli.js');
const tmr: tmrm.TaskMockRunner = new tmrm.TaskMockRunner(taskPath);

tmr.setInput('command', 'breaking');
tmr.setInput('baseSpecPath', 'C:\\specs\\base.yaml');
tmr.setInput('revisionSpecPath', 'C:\\specs\\revision.yaml');
tmr.setInput('outputFormat', 'json');
tmr.setInput('outputFile', 'C:\\results\\breaking.json');
tmr.setInput('failOnDiff', 'true');

tmr.registerMock('azure-pipelines-task-lib/toolrunner', mtr);

tmr.registerMock('os', {
  platform: () => 'win32',
  arch: () => 'x64',
});

const a: ma.TaskLibAnswers = {
    "which": { 
        "oasdiff.exe": "C:\\tools\\oasdiff.exe"
    },
    "checkPath": { 
        "C:\\tools\\oasdiff.exe": true
    },
    "exec": {
        "C:\\tools\\oasdiff.exe --version": {
            "code": 0,
            "stdout": "oasdiff 1.10.0",
            "stderr": ""
        },
        "C:\\tools\\oasdiff.exe breaking C:\\specs\\base.yaml C:\\specs\\revision.yaml --format json --output-file C:\\results\\breaking.json --fail-on-diff": {
            "code": 0,
            "stdout": "",
            "stderr": ""
        }
    }
} as ma.TaskLibAnswers;
tmr.setAnswers(a);

tmr.run();
