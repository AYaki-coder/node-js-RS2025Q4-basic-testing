import { generateLinkedList, LinkedListNode } from './index';

describe('generateLinkedList', () => {
  // Check match by expect(...).toStrictEqual(...)
  test('should generate linked list from values 1', () => {
    const inputValues = [1, 20, 300];

    const expectedOutput: LinkedListNode<number> = {
      value: 1,
      next: {
        value: 20,
        next: {
          value: 300,
          next: {
            value: null,
            next: null,
          },
        },
      },
    };

    const result = generateLinkedList(inputValues);
    expect(result).toStrictEqual(expectedOutput);
  });

  // Check match by comparison with snapshot
  test('should generate linked list from values 2', () => {
    const inputValues = ['America', 'Australia', 'Europe', 'Africa', 'Asia'];
    const result = generateLinkedList(inputValues);

    expect(result).toMatchSnapshot();
  });
});
