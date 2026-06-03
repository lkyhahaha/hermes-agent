
import { RegressionRunner } from '../packages/automation-runner/src/index.ts';
import fs from 'fs';
import path from 'path';

async function run() {
    const scriptPath = path.resolve(process.cwd(), 'smoke-test.spec.ts');
    const scriptContent = fs.readFileSync(scriptPath, 'utf-8');

    console.log('Starting RegressionRunner...');
    const runner = new RegressionRunner({
        headless: true,
        timeout: 60000
    });

    console.log('Executing script...');
    const result = await runner.executeScript(scriptContent);
    
    console.log('Result:', JSON.stringify(result, null, 2));
    
    if (result.success) {
        console.log('✅ Smoke test passed!');
    } else {
        console.log('❌ Smoke test failed!');
        console.error(result.error);
    }
    
    process.exit(result.success ? 0 : 1);
}

run().catch(err => {
    console.error(err);
    process.exit(1);
});
