"""Числа словами для озвучки (русский и казахский), 0–999 999 999."""

RU_U = ["ноль", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять", "десять", "одиннадцать", "двенадцать",
        "тринадцать", "четырнадцать", "пятнадцать", "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать"]
RU_T = ["", "", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто"]
RU_H = ["", "сто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот"]


def _ru3(n, fem=False):
    out = []
    h, r = divmod(n, 100)
    if h:
        out.append(RU_H[h])
    if r >= 20:
        t, u = divmod(r, 10)
        out.append(RU_T[t])
        if u:
            out.append(("одна" if u == 1 else "две" if u == 2 else RU_U[u]) if fem else RU_U[u])
    elif r:
        out.append(("одна" if r == 1 else "две" if r == 2 else RU_U[r]) if fem else RU_U[r])
    return out


def _plural(n, forms):
    n = abs(n) % 100
    if 10 < n < 20:
        return forms[2]
    n %= 10
    return forms[0] if n == 1 else forms[1] if 2 <= n <= 4 else forms[2]


def ru(n):
    if n == 0:
        return "ноль"
    out = []
    mil, rest = divmod(n, 1_000_000)
    th, u = divmod(rest, 1000)
    if mil:
        out += _ru3(mil) + [_plural(mil, ("миллион", "миллиона", "миллионов"))]
    if th:
        out += ([] if th == 1 else _ru3(th, fem=True)) + [_plural(th, ("тысяча", "тысячи", "тысяч"))]
    if u:
        out += _ru3(u)
    return " ".join(out)


KK_U = ["", "бір", "екі", "үш", "төрт", "бес", "алты", "жеті", "сегіз", "тоғыз"]
KK_T = ["", "он", "жиырма", "отыз", "қырық", "елу", "алпыс", "жетпіс", "сексен", "тоқсан"]


def _kk3(n):
    out = []
    h, r = divmod(n, 100)
    if h:
        out += ([KK_U[h]] if h > 1 else []) + ["жүз"]
    t, u = divmod(r, 10)
    if t:
        out.append(KK_T[t])
    if u:
        out.append(KK_U[u])
    return out


def kk(n):
    if n == 0:
        return "нөл"
    out = []
    mil, rest = divmod(n, 1_000_000)
    th, u = divmod(rest, 1000)
    if mil:
        out += _kk3(mil) + ["миллион"]
    if th:
        out += (_kk3(th) if th > 1 else ["бір"]) + ["мың"]
    if u:
        out += _kk3(u)
    return " ".join(out)
