export {};

// 1. Чистые функции для работы с массивами

// Возвращает элементы массива, кратные divisor
const filterMultiples = (numbers: number[], divisor: number): number[] =>
  numbers.filter(n => n % divisor === 0);

// Объединяет массив строк через разделитель
const joinStrings = (strings: string[], separator: string): string =>
  strings.join(separator);

// Возвращает новый массив объектов, отсортированный по значению свойства key
const sortByProperty = <T, K extends keyof T>(items: T[], key: K): T[] =>
  [...items].sort((a, b) => {
    const va = a[key];
    const vb = b[key];
    if (va < vb) return -1;
    if (va > vb) return  1;
    return 0;
  });


// 2. Функция высшего порядка: декоратор логирования

// withLogging принимает любую функцию fn и возвращает новую функцию с тем же
// сигнатурой, которая перед вызовом fn выводит имя функции и переданные аргументы.
const withLogging = <Args extends unknown[], R>(
  fn: (...args: Args) => R
): ((...args: Args) => R) => {
  return (...args: Args): R => {
    console.log(`[LOG] Вызов "${fn.name}" с аргументами:`, args);
    const result = fn(...args);
    console.log(`[LOG] Результат:`, result);
    return result;
  };
};


// Демонстрация

const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 18];
console.log('Числа, кратные 3:', filterMultiples(numbers, 3));
// → [3, 6, 9, 12, 15, 18]

const words = ['функциональное', 'программирование', 'на', 'TypeScript'];
console.log('Объединение через " | ":', joinStrings(words, ' | '));

interface Product {
  name: string;
  price: number;
  rating: number;
}

const products: Product[] = [
  { name: 'Клавиатура', price: 3500, rating: 4.5 },
  { name: 'Мышь',       price: 1200, rating: 4.8 },
  { name: 'Монитор',    price: 28000, rating: 4.2 },
  { name: 'Наушники',   price: 5000, rating: 4.7 },
];

console.log('Сортировка по цене:');
console.table(sortByProperty(products, 'price').map(p => p.name));

console.log('Сортировка по рейтингу:');
console.table(sortByProperty(products, 'rating').map(p => p.name));

console.log('\n--- Логирование ---');
const loggedFilter = withLogging(filterMultiples);
loggedFilter([4, 6, 7, 8, 10, 11, 12], 4);

const loggedJoin = withLogging(joinStrings);
loggedJoin(['hello', 'world'], ' => ');
