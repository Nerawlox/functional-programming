open System

//  Чистые математические операции
//  Каждая функция чистая: зависит только от аргументов, не имеет побочных эффектов.
//  Результат — Result<float, string>, чтобы корректно сообщать об ошибках
//  (деление на ноль, корень из отрицательного и т.п.).

let add      a b = Ok (a + b)
let subtract a b = Ok (a - b)
let multiply a b = Ok (a * b)

let divide a b =
    if b = 0.0 then Error "Деление на ноль невозможно"
    else Ok (a / b)

let power a b = Ok (Math.Pow(a, b))

let sqrt' a =
    if a < 0.0 then Error "Корень из отрицательного числа не определён"
    else Ok (Math.Sqrt a)

// Тригонометрия - угол задаётся в градусах, переводим в радианы (чистое преобразование)
let toRadians (deg: float) : float = deg * Math.PI / 180.0
let sin' a = Ok (Math.Sin (toRadians a))
let cos' a = Ok (Math.Cos (toRadians a))

let tan' a =
    // Тангенс не определён при 90° + 180°·k
    let normalized = ((a % 180.0) + 180.0) % 180.0
    if abs (normalized - 90.0) < 1e-9 then Error "Тангенс не определён для этого угла"
    else Ok (Math.Tan (toRadians a))


//  Описание операции (неизменяемая запись)
//  Каждой команде сопоставлены: подпись, число аргументов и сама функция.

type Operation =
    { Name:     string
      Args:     int
      Compute:  float list -> Result<float, string> }

// Функции высшего порядка-адаптеры: оборачивают бинарные/унарные функции
// в единый интерфейс (float list -> Result<float,string>).
let binary (f: float -> float -> Result<float, string>) : float list -> Result<float, string> =
    fun args ->
        match args with
        | [a; b] -> f a b
        | _      -> Error "Нужно два числа"

let unary (f: float -> Result<float, string>) : float list -> Result<float, string> =
    fun args ->
        match args with
        | [a] -> f a
        | _   -> Error "Нужно одно число"

// Таблица операций - неизменяемый Map (команда - операция)
let operations : Map<string, Operation> =
    [ "+",    { Name = "Сложение";        Args = 2; Compute = binary add }
      "-",    { Name = "Вычитание";       Args = 2; Compute = binary subtract }
      "*",    { Name = "Умножение";       Args = 2; Compute = binary multiply }
      "/",    { Name = "Деление";         Args = 2; Compute = binary divide }
      "^",    { Name = "Степень";         Args = 2; Compute = binary power }
      "sqrt", { Name = "Квадратный корень"; Args = 1; Compute = unary sqrt' }
      "sin",  { Name = "Синус (град.)";    Args = 1; Compute = unary sin' }
      "cos",  { Name = "Косинус (град.)";  Args = 1; Compute = unary cos' }
      "tan",  { Name = "Тангенс (град.)";  Args = 1; Compute = unary tan' } ]
    |> Map.ofList


// Чистый парсинг ввода

let parseNumber (s: string) : Result<float, string> =
    match Double.TryParse(s, Globalization.NumberStyles.Float, Globalization.CultureInfo.InvariantCulture) with
    | true, v  -> Ok v
    | false, _ ->
        // Пробуем с запятой как разделителем
        match Double.TryParse(s.Replace(",", "."), Globalization.NumberStyles.Float, Globalization.CultureInfo.InvariantCulture) with
        | true, v  -> Ok v
        | false, _ -> Error (sprintf "'%s' — не число" s)

// Сворачиваем список Result в Result списка (функция высшего порядка)
let sequenceResults (results: Result<float, string> list) : Result<float list, string> =
    let folder acc item =
        match acc, item with
        | Ok xs, Ok x   -> Ok (xs @ [x])
        | Error e, _    -> Error e
        | _, Error e    -> Error e
    List.fold folder (Ok []) results

// Разбор всей строки команды - (операция, аргументы)
let parseCommand (input: string) : Result<Operation * float list, string> =
    // Убираем возможный BOM / неразрывные и нулевой ширины символы
    let cleaned = input.Trim([| '﻿'; '​'; ' '; '\t'; '\r'; '\n' |])
    let tokens = cleaned.Split([| ' ' |], StringSplitOptions.RemoveEmptyEntries) |> Array.toList
    match tokens with
    | [] -> Error "Пустой ввод"
    | cmd :: rest ->
        match Map.tryFind (cmd.ToLower()) operations with
        | None -> Error (sprintf "Неизвестная операция: '%s'" cmd)
        | Some op ->
            if List.length rest <> op.Args then
                Error (sprintf "Операция '%s' требует %d аргумент(ов)" cmd op.Args)
            else
                rest
                |> List.map parseNumber
                |> sequenceResults
                |> Result.map (fun nums -> (op, nums))

// Чистое вычисление: строка - результат
let evaluate (input: string) : Result<float, string> =
    parseCommand input
    |> Result.bind (fun (op, args) -> op.Compute args)


// Ввод-вывод (побочные эффекты изолированы здесь)

let printHelp () =
    printfn "КАЛЬКУЛЯТОР (F#)"
    printfn "Формат: <операция> <число> [число]"
    printfn ""
    printfn "Доступные операции:"
    printfn "  + a b      сложение"
    printfn "  - a b      вычитание"
    printfn "  * a b      умножение"
    printfn "  / a b      деление"
    printfn "  ^ a b      возведение в степень"
    printfn "  sqrt a     квадратный корень"
    printfn "  sin a      синус (градусы)"
    printfn "  cos a      косинус (градусы)"
    printfn "  tan a      тангенс (градусы)"
    printfn ""
    printfn "  help       показать справку"
    printfn "  exit       выход"
    printfn ""
    printfn "Примеры:  + 2 3   |   sqrt 16   |   sin 30   |   ^ 2 10"

// Главный цикл. Состояние не мутируется - рекурсия с передачей данных.
let rec loop () =
    printf "\n> "
    let input = Console.ReadLine()
    match input with
    | null -> ()
    | _ ->
        match input.Trim().ToLower() with
        | "exit" | "quit" -> printfn "До свидания!"
        | "help" | ""     -> printHelp (); loop ()
        | _ ->
            match evaluate input with
            | Ok result -> printfn "= %g" result
            | Error msg -> printfn "Ошибка: %s" msg
            loop ()

// Точка входа
printHelp ()
loop ()
