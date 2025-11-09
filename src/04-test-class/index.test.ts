import lodash from 'lodash';
import {
  BankAccount,
  getBankAccount,
  InsufficientFundsError,
  SynchronizationFailedError,
  TransferFailedError,
} from '.';

describe('BankAccount', () => {
  let bankAccount: BankAccount;

  const initialBalance = 500;
  const moneyForTransfer = 100;

  beforeEach(() => {
    bankAccount = getBankAccount(initialBalance);
  });

  test('should create account with initial balance', () => {
    const balance = 1000;
    const account = getBankAccount(balance);
    expect(account.getBalance()).toBe(balance);
  });

  test('should throw InsufficientFundsError error when withdrawing more than balance', () => {
    expect(() => bankAccount.withdraw(initialBalance + 100)).toThrow(
      InsufficientFundsError,
    );
  });

  test('should throw error when transferring more than balance', () => {
    const anotherAccount = getBankAccount(0);
    expect(() =>
      bankAccount.transfer(initialBalance + 100, anotherAccount),
    ).toThrow();
  });

  test('should throw error when transferring to the same account', () => {
    expect(() => bankAccount.transfer(moneyForTransfer, bankAccount)).toThrow(
      TransferFailedError,
    );
  });

  test('should deposit money', () => {
    const moneyForDeposit = 20;
    bankAccount.deposit(moneyForDeposit);
    expect(bankAccount.getBalance()).toBe(initialBalance + moneyForDeposit);
  });

  test('should withdraw money', () => {
    const moneyForWithdraw = 20;
    bankAccount.withdraw(moneyForWithdraw);
    expect(bankAccount.getBalance()).toBe(initialBalance - moneyForWithdraw);
  });

  test('should transfer money', () => {
    const anotherAccountBalance = 0;
    const anotherAccount = getBankAccount(anotherAccountBalance);

    bankAccount.transfer(moneyForTransfer, anotherAccount);

    expect(bankAccount.getBalance()).toBe(initialBalance - moneyForTransfer);
    expect(anotherAccount.getBalance()).toBe(
      anotherAccountBalance + moneyForTransfer,
    );
  });

  test('fetchBalance should return number in case if request did not failed', async () => {
    const balance = 50;

    const spy = jest.spyOn(lodash, 'random');
    spy.mockReturnValueOnce(balance);
    spy.mockReturnValueOnce(1);

    const result = await bankAccount.fetchBalance();

    expect(typeof result).toBe('number');
    expect(result).toBe(balance);
    expect(spy).toHaveBeenCalledTimes(2);

    spy.mockReset();
    spy.mockRestore();
  });

  test('should set new balance if fetchBalance returned number', async () => {
    const fetchedBalance = 42;

    const fetchBalanceSpy = jest.spyOn(BankAccount.prototype, 'fetchBalance');
    fetchBalanceSpy.mockResolvedValue(fetchedBalance);

    await bankAccount.synchronizeBalance();

    expect(bankAccount.getBalance()).toBe(fetchedBalance);
    expect(fetchBalanceSpy).toHaveBeenCalledTimes(1);

    fetchBalanceSpy.mockReset();
    fetchBalanceSpy.mockRestore();
  });

  test('should throw SynchronizationFailedError if fetchBalance returned null', async () => {
    const fetchBalanceSpy = jest.spyOn(BankAccount.prototype, 'fetchBalance');
    fetchBalanceSpy.mockResolvedValue(null);

    expect(() => bankAccount.synchronizeBalance()).rejects.toThrow(
      SynchronizationFailedError,
    );

    expect(bankAccount.getBalance()).toBe(initialBalance);
    expect(fetchBalanceSpy).toHaveBeenCalledTimes(1);

    fetchBalanceSpy.mockReset();
    fetchBalanceSpy.mockRestore();
  });
});
