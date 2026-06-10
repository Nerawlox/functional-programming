// 1. Чистые функции для работы с массивами

// Возвращает только чётные числа
const filterEven = arr => arr.filter(n => n % 2 === 0);

// Возвращает квадраты чисел
const squareAll = arr => arr.map(n => n ** 2);

// Возвращает объекты, у которых есть указанное свойство
const filterByProperty = (arr, prop) => arr.filter(obj => prop in obj);

// Возвращает сумму чисел
const sum = arr => arr.reduce((acc, n) => acc + n, 0);


// 2. Функция высшего порядка

// Применяет функцию к каждому элементу массива
const applyToAll = (fn, arr) => arr.map(fn);


// 3. Составные операции

// Сумма квадратов всех чётных чисел в массиве
const sumOfSquaresOfEvens = arr => sum(squareAll(filterEven(arr)));

// Среднее арифметическое значений свойства prop для объектов,
// у которых значение этого свойства больше threshold
const averageAboveThreshold = (arr, prop, threshold) => {
  const values = arr
    .filter(obj => prop in obj && obj[prop] > threshold)
    .map(obj => obj[prop]);

  if (values.length === 0) return null;
  return sum(values) / values.length;
};


// Демонстрация

const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

console.log("Исходный массив:", numbers);
console.log("Чётные числа:", filterEven(numbers));
console.log("Квадраты:", applyToAll(n => n ** 2, numbers));
console.log("Сумма:", sum(numbers));
console.log("Сумма квадратов чётных:", sumOfSquaresOfEvens(numbers));

const people = [
  { name: "Alice", age: 30 },
  { name: "Bob", age: 17 },
  { name: "Charlie", age: 25 },
  { name: "Diana" },             // нет свойства age
  { name: "Eve", age: 19 },
];

console.log("\nМассив объектов:", people);
console.log("Объекты со свойством age:", filterByProperty(people, "age"));
console.log(
  "Среднее значение age (> 18):",
  averageAboveThreshold(people, "age", 18)
);