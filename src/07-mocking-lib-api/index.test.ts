import axios from 'axios';
import { THROTTLE_TIME, throttledGetDataFromApi } from './index';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;
const PATH = '/some_path';

describe('throttledGetDataFromApi', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockedAxios.create.mockReturnThis();
  });

  test('should create instance with provided base url', async () => {
    mockedAxios.get.mockResolvedValue({ data: { mock: 'data' } });

    await throttledGetDataFromApi(PATH);
    expect(mockedAxios.create).toHaveBeenCalledWith({
      baseURL: 'https://jsonplaceholder.typicode.com',
    });
  });

  test('should perform request to correct provided url', async () => {
    mockedAxios.get.mockResolvedValue({ data: { mock: 'data' } });

    await throttledGetDataFromApi(PATH);
    jest.advanceTimersByTime(THROTTLE_TIME);
    expect(mockedAxios.get).toHaveBeenCalledTimes(1);
    expect(mockedAxios.get).toHaveBeenCalledWith(PATH);
  });

  test('should return response data', async () => {
    const MOCK_RESPONSE_DATA = { userId: 1, id: 1, title: 'some title' };

    mockedAxios.get.mockResolvedValue({
      data: MOCK_RESPONSE_DATA,
      status: 200,
      statusText: 'OK',
    });

    const data = await throttledGetDataFromApi(PATH);
    jest.advanceTimersByTime(THROTTLE_TIME);

    expect(data).toEqual(MOCK_RESPONSE_DATA);
  });
});
