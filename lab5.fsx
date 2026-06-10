//  1. Базовые математические операции (чистые функции)
//  В F# функции каррированы по умолчанию: тип 'add' — int -> int -> int,
//  то есть это функция, возвращающая функцию.

let add      (a: float) (b: float) : float = a + b
let subtract (a: float) (b: float) : float = a - b
let multiply (a: float) (b: float) : float = a * b

// Деление с защитой от деления на ноль — возвращаем Option
let divide (a: float) (b: float) : float option =
    if b = 0.0 then None
    else Some (a / b)


// 2. Рекурсивный факториал
//  Используем ключевое слово 'rec'. Данные неизменяемы - состояние передаётся
//  через аргументы, а не через мутацию.

let rec factorial (n: int) : int =
    if n < 0 then
        failwith "Факториал не определён для отрицательных чисел"
    elif n <= 1 then 1
    else n * factorial (n - 1)

// Хвосто-рекурсивный вариант (через аккумулятор) - не переполняет стек
let factorialTail (n: int) : int =
    let rec loop acc i =
        if i <= 1 then acc
        else loop (acc * i) (i - 1)
    loop 1 n


//  3. Каррирование: специализированные функции из общих
//  Частично применяем общие функции, фиксируя один аргумент.

let increment = add 1.0          // прибавить 1
let double    = multiply 2.0     // удвоить
let triple    = multiply 3.0     // утроить
let halve     = fun x -> divide x 2.0   // разделить пополам

// Функция высшего порядка: применяет бинарную операцию к списку, сворачивая его
let reduceWith (op: float -> float -> float) (init: float) (xs: float list) : float =
    List.fold op init xs


// Демонстрация

printfn "Базовые операции"
printfn "add 5 3       = %f" (add 5.0 3.0)
printfn "subtract 5 3  = %f" (subtract 5.0 3.0)
printfn "multiply 5 3  = %f" (multiply 5.0 3.0)
printfn "divide 6 3    = %A" (divide 6.0 3.0)
printfn "divide 6 0    = %A" (divide 6.0 0.0)

printfn "\nФакториал"
for n in 0 .. 6 do
    printfn "%d! = %d" n (factorial n)
printfn "10! (tail)    = %d" (factorialTail 10)

printfn "\nКаррированные специализации"
printfn "increment 10  = %f" (increment 10.0)
printfn "double 7      = %f" (double 7.0)
printfn "triple 7      = %f" (triple 7.0)
printfn "halve 10      = %A" (halve 10.0)

printfn "\nСвёртка списка функцией высшего порядка"
let numbers = [ 1.0; 2.0; 3.0; 4.0; 5.0 ]
printfn "Сумма         = %f" (reduceWith add 0.0 numbers)
printfn "Произведение  = %f" (reduceWith multiply 1.0 numbers)
