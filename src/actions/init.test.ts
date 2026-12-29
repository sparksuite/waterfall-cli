// Imports
import path from 'path';
import init from './init';

const entry = path.join(__dirname, '..', '..', 'test-file-trees', 'primary', 'entry.js');

describe('#init()', () => {
	const argv = process.argv;
	const exitCode = process.exitCode;

	afterEach(() => {
		process.argv = argv;
		process.exitCode = exitCode;
		jest.restoreAllMocks();
	});

	it('Shows help for a top-level command group', async () => {
		const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
		process.argv = ['node', entry, 'menu'];
		await init({});
		expect(log).toHaveBeenCalledWith(expect.stringContaining('Place an order'));
	});

	it('Shows the same help as --help for a command group without a handler', async () => {
		const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
		const onStart = jest.fn();
		process.argv = ['node', entry, 'menu', 'order', '--help'];
		await init({ onStart });
		const help = log.mock.calls;
		expect(help).toContainEqual([expect.stringContaining('Order a pizza')]);

		log.mockClear();
		process.argv = ['node', entry, 'menu', 'order'];
		await init({ onStart });
		expect(log.mock.calls).toEqual(help);
		expect(onStart).not.toHaveBeenCalled();
		expect(process.exitCode).toBe(exitCode);
	});

	it('Runs a parent command that has its own handler', async () => {
		const onStart = jest.fn();
		jest.spyOn(console, 'log').mockImplementation(() => undefined);
		process.argv = [
			'node',
			path.join(__dirname, '..', '..', 'test-projects', 'pizza-ordering', 'cli', 'entry.js'),
			'order',
		];
		await init({ onStart });
		expect(onStart).toHaveBeenCalledTimes(1);
		expect(process.exitCode).toBe(exitCode);
	});

	it('Runs the selected command inside a group', async () => {
		const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
		process.argv = ['node', entry, 'menu', 'order', 'pizza'];
		await init({});
		expect(log).toHaveBeenCalledWith('Pizza ordered');
	});
});
