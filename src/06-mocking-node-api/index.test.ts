import { readFileAsynchronously, doStuffByTimeout, doStuffByInterval } from '.';
import { join } from 'path';
import { existsSync } from 'fs';
import { readFile } from 'fs/promises';

describe('doStuffByTimeout', () => {
  let setTimeoutSpy: jest.SpyInstance;
  let callbackMock: jest.Mock;

  const EXPECTED_TIMEOUT_MS = 1500;

  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  beforeEach(() => {
    setTimeoutSpy = jest.spyOn(global, 'setTimeout');
    callbackMock = jest.fn();
    jest.clearAllTimers();
  });

  afterEach(() => {
    setTimeoutSpy.mockReset();
    setTimeoutSpy.mockRestore();
  });

  test('should set timeout with provided callback and timeout', () => {
    doStuffByTimeout(callbackMock, EXPECTED_TIMEOUT_MS);

    expect(setTimeoutSpy).toHaveBeenCalledWith(
      callbackMock,
      EXPECTED_TIMEOUT_MS,
    );
  });

  test('should call callback only after timeout', () => {
    doStuffByTimeout(callbackMock, EXPECTED_TIMEOUT_MS);
    jest.advanceTimersByTime(EXPECTED_TIMEOUT_MS - 1);
    expect(callbackMock).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(callbackMock).toHaveBeenCalledTimes(1);
  });
});

describe('doStuffByInterval', () => {
  let setIntervalSpy: jest.SpyInstance;
  let callbackMock: jest.Mock;

  const EXPECTED_INTERVAL_MS = 1500;

  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  beforeEach(() => {
    setIntervalSpy = jest.spyOn(global, 'setInterval');
    callbackMock = jest.fn();
    jest.clearAllTimers();
  });

  afterEach(() => {
    setIntervalSpy.mockReset();
    setIntervalSpy.mockRestore();
  });

  test('should set interval with provided callback and timeout', () => {
    doStuffByInterval(callbackMock, EXPECTED_INTERVAL_MS);
    expect(setIntervalSpy).toHaveBeenCalledWith(
      callbackMock,
      EXPECTED_INTERVAL_MS,
    );
  });

  test('should call callback multiple times after multiple intervals', () => {
    doStuffByInterval(callbackMock, EXPECTED_INTERVAL_MS);

    expect(callbackMock).not.toHaveBeenCalled();

    jest.advanceTimersByTime(EXPECTED_INTERVAL_MS);
    expect(callbackMock).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(EXPECTED_INTERVAL_MS);
    expect(callbackMock).toHaveBeenCalledTimes(2);

    jest.advanceTimersByTime(EXPECTED_INTERVAL_MS * 3);
    expect(callbackMock).toHaveBeenCalledTimes(5);
  });
});

jest.mock('path');
jest.mock('fs');
jest.mock('fs/promises');

const mockJoin = join as jest.Mock;
const mockExistsSync = existsSync as jest.Mock;
const mockReadFile = readFile as jest.Mock;

describe('readFileAsynchronously', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockJoin.mockImplementation((...args) => args.join('/'));
  });

  test('should call join with pathToFile', async () => {
    const PATH_TO_FILE = 'some_dir/some_file.txt';

    mockExistsSync.mockReturnValue(true);
    mockReadFile.mockResolvedValue(Buffer.from('this is a test'));

    await readFileAsynchronously(PATH_TO_FILE);

    expect(mockJoin).toHaveBeenCalledTimes(1);
    expect(mockJoin).toHaveBeenCalledWith(expect.any(String), PATH_TO_FILE);
  });

  test('should return null if file does not exist', async () => {
    mockExistsSync.mockReturnValue(false);

    const result = await readFileAsynchronously('non-existent.txt');

    expect(result).toBeNull();
    expect(mockReadFile).not.toHaveBeenCalled();
  });

  test('should return file content if file exists', async () => {
    const MOCK_CONTENT = 'Hello, World!';
    const PATH_TO_FILE = 'some_dir/some_file.txt';

    mockExistsSync.mockReturnValue(true);
    mockReadFile.mockResolvedValue(Buffer.from(MOCK_CONTENT));

    const result = await readFileAsynchronously(PATH_TO_FILE);

    expect(result).toBe(MOCK_CONTENT);
  });
});
