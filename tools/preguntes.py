"""Source of the tutor's short questions (probes) for the prototype.

Run from the repository root:  python3 tools/preguntes.py
It checks every question with sympy and writes content/probes/prototip.json.

Each question is P(skill, check, kind, data, stem, options):
  - skill, check: the skill id and the 1-based index of the check it covers (content/skills.json).
  - kind / data: how the correct answer is verified.
      "n"   data = a numeric expression; the correct option must equal it.
      "eq"  data = an equation in x; the correct option is its solution ("x = …").
      "ex"  data = an expression in x (or x, y); the correct option must be equivalent to it.
      "sys" data = two equations in x, y; the correct option is the pair (x, y).
      "cmp" data = (a, b); the correct option is the sign "<", ">" or "=" between them.
      "txt" no automatic check (conceptual question); David reviews it by hand.
    Numeric kinds also check that NO wrong option is equivalent to the correct one.
  - options: the FIRST option is the correct one, written as text; each wrong one is (text, error code).
    The page shuffles the options when it shows them.
Texts use the real minus sign (−), the middle dot (·) and x², as the student will read them.
"""
import json, os, re, sys
from sympy import symbols, Eq, solve, simplify, Rational, nsimplify, sympify
from sympy.parsing.sympy_parser import parse_expr, standard_transformations, implicit_multiplication_application

x, y = symbols("x y")
T = standard_transformations + (implicit_multiplication_application,)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def norm(s):
    s = s.replace("−", "-").replace("·", "*").replace("²", "**2").replace("³", "**3").replace("½", "(1/2)")
    s = s.replace(":", "/").replace("x/", "x/")
    return s


def num(s):
    return parse_expr(norm(s), local_dict={"x": x, "y": y}, transformations=T)


def val_of(kind, text):
    """The mathematical value that an option's text states."""
    t = text.strip()
    if kind == "eq":
        m = re.fullmatch(r"x\s*=\s*(.+)", t)
        return num(m.group(1)) if m else None
    if kind == "sys":
        m = re.fullmatch(r"x\s*=\s*([^,]+),\s*y\s*=\s*(.+)", t)
        return (num(m.group(1)), num(m.group(2))) if m else None
    if kind == "cmp":
        return t
    return num(t)


def truth(kind, data):
    if kind == "n":
        return num(data)
    if kind == "ex":
        return num(data)
    if kind == "eq":
        l, r = data.split("=")
        sol = solve(Eq(num(l), num(r)), x)
        assert len(sol) == 1, f"{data}: {sol}"
        return sol[0]
    if kind == "sys":
        e1, e2 = data
        eqs = [Eq(num(a), num(b)) for a, b in (e.split("=") for e in (e1, e2))]
        s = solve(eqs, [x, y], dict=True)
        assert len(s) == 1, f"{data}: {s}"
        return (s[0][x], s[0][y])
    if kind == "cmp":
        a, b = num(data[0]), num(data[1])
        return "<" if a < b else ">" if a > b else "="


def same(a, b):
    if a is None or b is None:
        return False
    if isinstance(a, tuple):
        return all(simplify(p - q) == 0 for p, q in zip(a, b))
    if isinstance(a, str):
        return a == b
    return simplify(a - b) == 0


ALL = []
ERR = json.load(open(os.path.join(ROOT, "content", "errors.json"), encoding="utf8"))["errors"]


def P(skill, check, kind, data, stem, options):
    correct, *wrong = options
    assert len(wrong) == 3, f"{skill}/{check}: needs 3 wrong options"
    for _, code in wrong:
        assert code in ERR, f"{skill}/{check}: unknown error code {code}"
    if kind != "txt":
        t = truth(kind, data)
        v = val_of(kind, correct)
        assert same(t, v), f"{skill}/{check} «{stem}»: correct option «{correct}» ≠ {t}"
        for w, _ in wrong:
            assert not same(t, val_of(kind, w)), f"{skill}/{check} «{stem}»: wrong option «{w}» is also correct"
    texts = [correct] + [w for w, _ in wrong]
    assert len(set(texts)) == 4, f"{skill}/{check}: repeated options"
    n = sum(1 for q in ALL if q["skill"] == skill and q["check"] == check) + 1
    ALL.append({"id": f"{skill}.{check}.{n}", "skill": skill, "check": check, "stem": stem,
                "options": texts, "errors": [None] + [c for _, c in wrong], "auto": kind != "txt"})


# ───────────────────────────── Nombres enters ─────────────────────────────
S = "ent.recta"
P(S, 1, "txt", None, "Quin nombre és més gran: −7 o −3?",
  ["−3", ("−7", "ENT_ORDRE_NEGATIUS"), ("Són iguals", "ENT_ORDRE_NEGATIUS"), ("No es pot saber", "GEN_ALTRE")])
P(S, 1, "txt", None, "Quin d'aquests nombres és el més gran?",
  ["−1", ("−10", "ENT_ORDRE_NEGATIUS"), ("−5", "ENT_ORDRE_NEGATIUS"), ("−8", "ENT_ORDRE_NEGATIUS")])
P(S, 2, "cmp", ("-4", "-9"), "Quin signe va entre els dos nombres?  −4 ☐ −9",
  [">", ("<", "ENT_ORDRE_NEGATIUS"), ("=", "GEN_ALTRE"), ("No es poden comparar", "GEN_ALTRE")])
P(S, 2, "cmp", ("-2", "0"), "Quin signe va entre els dos nombres?  −2 ☐ 0",
  ["<", (">", "ENT_ORDRE_NEGATIUS"), ("=", "GEN_ALTRE"), ("No es poden comparar", "GEN_ALTRE")])
P(S, 3, "txt", None, "Ordena de més petit a més gran: 3, −5, 0, −1",
  ["−5, −1, 0, 3", ("−1, −5, 0, 3", "ENT_ORDRE_NEGATIUS"), ("0, −1, 3, −5", "ENT_ORDRE_NEGATIUS"), ("3, 0, −1, −5", "GEN_ALTRE")])
P(S, 3, "txt", None, "Ordena de més petit a més gran: −2, 4, −6, 1, −3",
  ["−6, −3, −2, 1, 4", ("−2, −3, −6, 1, 4", "ENT_ORDRE_NEGATIUS"), ("1, −2, −3, 4, −6", "ENT_ORDRE_NEGATIUS"), ("4, 1, −2, −3, −6", "GEN_ALTRE")])
P(S, 4, "txt", None, "A la recta real, a quin nombre arribes si surts del 0 i et mous 4 unitats cap a l'esquerra?",
  ["−4", ("4", "ENT_RECTA_MARQUES"), ("−3", "ENT_RECTA_MARQUES"), ("0,4", "GEN_ALTRE")])
P(S, 4, "txt", None, "A la recta real, el punt A és just a mig camí entre −6 i −2. Quin nombre és A?",
  ["−4", ("4", "ENT_RECTA_MARQUES"), ("−3", "ENT_RECTA_MARQUES"), ("−8", "GEN_CALCUL")])

S = "ent.suma-resta"
P(S, 1, "n", "-8+5", "Calcula: −8 + 5",
  ["−3", ("3", "ENT_SIGNE_SUMA"), ("−13", "ENT_SIGNE_SUMA"), ("13", "ENT_SIGNE_SUMA")])
P(S, 1, "n", "6+(-11)", "Calcula: 6 + (−11)",
  ["−5", ("5", "ENT_SIGNE_SUMA"), ("17", "ENT_SIGNE_SUMA"), ("−17", "ENT_SIGNE_SUMA")])
P(S, 2, "n", "3-(-4)", "Calcula: 3 − (−4)",
  ["7", ("−1", "ENT_RESTA_NEGATIU"), ("−7", "ENT_SIGNE_SUMA"), ("1", "ENT_RESTA_NEGATIU")])
P(S, 2, "n", "-5-(-2)", "Calcula: −5 − (−2)",
  ["−3", ("−7", "ENT_RESTA_NEGATIU"), ("3", "ENT_SIGNE_SUMA"), ("7", "ENT_SIGNE_SUMA")])
P(S, 3, "n", "-2+7-9+1", "Calcula: −2 + 7 − 9 + 1",
  ["−3", ("3", "ENT_SIGNE_SUMA"), ("−19", "ENT_SIGNE_SUMA"), ("−1", "GEN_CALCUL")])
P(S, 3, "n", "4-10+3-5", "Calcula: 4 − 10 + 3 − 5",
  ["−8", ("8", "ENT_SIGNE_SUMA"), ("−2", "GEN_CALCUL"), ("−22", "ENT_SIGNE_SUMA")])
P(S, 4, "n", "5-(3-8)", "Calcula: 5 − (3 − 8)",
  ["10", ("0", "ENT_MENYS_PARENTESI"), ("−6", "ENT_MENYS_PARENTESI"), ("−10", "ENT_SIGNE_SUMA")])
P(S, 4, "n", "-2-(-4+1)", "Calcula: −2 − (−4 + 1)",
  ["1", ("−5", "ENT_MENYS_PARENTESI"), ("3", "ENT_MENYS_PARENTESI"), ("−1", "ENT_SIGNE_SUMA")])

S = "ent.mult-div"
P(S, 1, "n", "(-6)*4", "Calcula: (−6) · 4",
  ["−24", ("24", "ENT_REGLA_SIGNES"), ("−2", "GEN_ALTRE"), ("−10", "GEN_ALTRE")])
P(S, 1, "n", "(-18)/(-3)", "Calcula: (−18) : (−3)",
  ["6", ("−6", "ENT_REGLA_SIGNES"), ("−15", "GEN_ALTRE"), ("54", "GEN_ALTRE")])
P(S, 2, "n", "(-2)*(-3)*(-1)", "Calcula: (−2) · (−3) · (−1)",
  ["−6", ("6", "ENT_COMPTA_NEGATIUS"), ("−5", "GEN_ALTRE"), ("5", "GEN_ALTRE")])
P(S, 2, "txt", None, "Quin signe té el producte (−1) · (−2) · (−3) · (−4)?",
  ["Positiu", ("Negatiu", "ENT_COMPTA_NEGATIUS"), ("Depèn de l'ordre dels factors", "ENT_COMPTA_NEGATIUS"), ("No té signe", "GEN_ALTRE")])
P(S, 3, "n", "(-3)**2", "Calcula: (−3)²",
  ["9", ("−9", "ENT_POTENCIA_SIGNE"), ("−6", "ALG_POTENCIA_PRODUCTE"), ("6", "ALG_POTENCIA_PRODUCTE")])
P(S, 3, "n", "-3**2", "Calcula: −3²",
  ["−9", ("9", "ENT_POTENCIA_SIGNE"), ("−6", "ALG_POTENCIA_PRODUCTE"), ("6", "ALG_POTENCIA_PRODUCTE")])

S = "ent.prioritat"
P(S, 1, "n", "4-3*(-2)", "Calcula: 4 − 3 · (−2)",
  ["10", ("−2", "ENT_PRIORITAT"), ("2", "ENT_REGLA_SIGNES"), ("−10", "ENT_SIGNE_SUMA")])
P(S, 1, "n", "-6+12/(-3)", "Calcula: −6 + 12 : (−3)",
  ["−10", ("2", "ENT_PRIORITAT"), ("−2", "ENT_REGLA_SIGNES"), ("−18", "GEN_CALCUL")])
P(S, 2, "n", "(-2)**3-2*(5-7)", "Calcula: (−2)³ − 2 · (5 − 7)",
  ["−4", ("−12", "ENT_REGLA_SIGNES"), ("20", "ENT_PRIORITAT"), ("4", "ENT_POTENCIA_SIGNE")])
P(S, 2, "n", "3*(-1)**2-(4-6)", "Calcula: 3 · (−1)² − (4 − 6)",
  ["5", ("1", "ENT_MENYS_PARENTESI"), ("−1", "ENT_POTENCIA_SIGNE"), ("11", "ENT_PRIORITAT")])
P(S, 3, "txt", None, "Un alumne ha fet: 2 + 3 · 4 = 5 · 4 = 20. Què ha fet malament?",
  ["Ha sumat abans de multiplicar", ("Res, està bé", "ENT_PRIORITAT"), ("S'ha equivocat en 5 · 4", "GEN_ALTRE"), ("Havia de restar", "GEN_ALTRE")])
P(S, 3, "txt", None, "Un alumne ha fet: 10 − 2 · (−3) = 8 · (−3) = −24. Què ha fet malament?",
  ["Ha restat abans de multiplicar", ("Res, està bé", "ENT_PRIORITAT"), ("S'ha equivocat de signe en 8 · (−3)", "ENT_REGLA_SIGNES"), ("Havia de sumar 2 i −3", "GEN_ALTRE")])

S = "ent.distributiva"
P(S, 1, "txt", None, "3 · (4 − 7) es pot calcular de dues maneres. Quina de les opcions fa bé les dues?",
  ["3 · (−3) = −9  i  12 − 21 = −9", ("3 · (−3) = −9  i  12 − 7 = 5", "ENT_DISTRIB_INCOMPLETA"),
   ("3 · 3 = 9  i  12 − 21 = −9", "ENT_SIGNE_SUMA"), ("3 · (−3) = −9  i  12 + 21 = 33", "ENT_DISTRIB_SIGNE")])
P(S, 1, "n", "5*(2-6)", "Calcula distribuint: 5 · (2 − 6)",
  ["−20", ("4", "ENT_DISTRIB_INCOMPLETA"), ("40", "ENT_DISTRIB_SIGNE"), ("20", "ENT_SIGNE_SUMA")])
P(S, 2, "txt", None, "Quin és el resultat de distribuir −2 · (5 − 3)?",
  ["−10 + 6", ("−10 − 6", "ENT_DISTRIB_SIGNE"), ("10 − 6", "ENT_DISTRIB_SIGNE"), ("−10 − 3", "ENT_DISTRIB_INCOMPLETA")])
P(S, 2, "n", "-4*(-1+3)", "Calcula distribuint: −4 · (−1 + 3)",
  ["−8", ("8", "ENT_DISTRIB_SIGNE"), ("−16", "ENT_DISTRIB_SIGNE"), ("7", "ENT_DISTRIB_INCOMPLETA")])
P(S, 3, "txt", None, "Quina expressió és igual a 6 · 7 + 6 · 3?",
  ["6 · (7 + 3)", ("6 · 7 · 3", "ENT_FACTOR_COMU"), ("12 · (7 + 3)", "ENT_FACTOR_COMU"), ("6 + (7 · 3)", "ENT_FACTOR_COMU")])
P(S, 3, "txt", None, "Quina expressió és igual a 5 · 9 − 5 · 4?",
  ["5 · (9 − 4)", ("5 · (9 + 4)", "ENT_FACTOR_COMU"), ("10 · (9 − 4)", "ENT_FACTOR_COMU"), ("5 · 9 − 4", "ENT_FACTOR_COMU")])

# ───────────────────────────── Llenguatge algebraic ─────────────────────────────
S = "alg.traduir"
P(S, 1, "txt", None, "Com s'escriu «el doble d'un nombre més tres»?",
  ["2x + 3", ("2(x + 3)", "ALG_TRADUCCIO_ORDRE"), ("x + 2 + 3", "ALG_TRADUCCIO_OPERACIO"), ("x² + 3", "ALG_POTENCIA_PRODUCTE")])
P(S, 1, "txt", None, "Com s'escriu «la meitat d'un nombre menys cinc»?",
  ["x/2 − 5", ("(x − 5)/2", "ALG_TRADUCCIO_ORDRE"), ("x − 2 − 5", "ALG_TRADUCCIO_OPERACIO"), ("2x − 5", "ALG_TRADUCCIO_OPERACIO")])
P(S, 2, "txt", None, "Avui en Pau té x anys. Com s'escriu la seva edat d'aquí a cinc anys?",
  ["x + 5", ("5x", "ALG_TRADUCCIO_OPERACIO"), ("x − 5", "ALG_TRADUCCIO_OPERACIO"), ("5", "ALG_TRADUCCIO_ORDRE")])
P(S, 2, "txt", None, "Com s'escriu el perímetre d'un quadrat de costat x?",
  ["4x", ("x²", "ALG_TRADUCCIO_OPERACIO"), ("x + 4", "ALG_TRADUCCIO_OPERACIO"), ("2x", "ALG_TRADUCCIO_OPERACIO")])
P(S, 3, "txt", None, "Quina expressió correspon a «el triple de la suma d'un nombre i 2»?",
  ["3(x + 2)", ("3x + 2", "ALG_TRADUCCIO_ORDRE"), ("x + 3 + 2", "ALG_TRADUCCIO_OPERACIO"), ("3 + x + 2", "ALG_TRADUCCIO_OPERACIO")])
P(S, 3, "txt", None, "Quina expressió correspon a «un nombre i el seu següent sumen 15»?",
  ["x + (x + 1) = 15", ("x + 1 = 15", "ALG_TRADUCCIO_ORDRE"), ("2x = 15", "ALG_TRADUCCIO_ORDRE"), ("x · (x + 1) = 15", "ALG_TRADUCCIO_OPERACIO")])

S = "alg.valor"
P(S, 1, "n", "3*4-5", "Quant val 3x − 5 quan x = 4?",
  ["7", ("29", "ALG_TRADUCCIO_ORDRE"), ("2", "GEN_CALCUL"), ("−7", "ENT_SIGNE_SUMA")])
P(S, 1, "n", "2*5**2", "Quant val 2x² quan x = 5?",
  ["50", ("100", "ENT_PRIORITAT"), ("20", "ALG_POTENCIA_PRODUCTE"), ("10", "ALG_POTENCIA_PRODUCTE")])
P(S, 2, "n", "2*(-3)**2-(-3)", "Quant val 2x² − x quan x = −3?",
  ["21", ("15", "ALG_SUBST_SENSE_PARENTESI"), ("−21", "ALG_SUBST_SENSE_PARENTESI"), ("39", "ENT_PRIORITAT")])
P(S, 2, "n", "-(-2)+4", "Quant val −x + 4 quan x = −2?",
  ["6", ("2", "ALG_SUBST_SENSE_PARENTESI"), ("−6", "ENT_SIGNE_SUMA"), ("−2", "ENT_REGLA_SIGNES")])
P(S, 3, "n", "2*3-(-1)", "Quant val 2a − b quan a = 3 i b = −1?",
  ["7", ("5", "ALG_SUBST_SENSE_PARENTESI"), ("−7", "ENT_SIGNE_SUMA"), ("4", "GEN_CALCUL")])
P(S, 3, "n", "(-2)*5+5", "Quant val a · b + b quan a = −2 i b = 5?",
  ["−5", ("−15", "ENT_SIGNE_SUMA"), ("15", "ENT_REGLA_SIGNES"), ("5", "GEN_CALCUL")])

S = "alg.reduir"
P(S, 1, "ex", "3*x-5*x+x", "Redueix: 3x − 5x + x",
  ["−x", ("−2x", "ALG_COEF_SIGNE"), ("9x", "ALG_COEF_SIGNE"), ("x", "ALG_COEF_SIGNE")])
P(S, 1, "ex", "-2*x+7*x-x", "Redueix: −2x + 7x − x",
  ["4x", ("5x", "ALG_COEF_SIGNE"), ("−10x", "ALG_COEF_SIGNE"), ("6x", "ALG_COEF_SIGNE")])
P(S, 2, "ex", "4*x+3-x-7", "Redueix: 4x + 3 − x − 7",
  ["3x − 4", ("−x", "ALG_TERMES_NO_SEMBLANTS"), ("3x + 10", "ALG_COEF_SIGNE"), ("5x − 4", "ALG_COEF_SIGNE")])
P(S, 2, "ex", "2*x-6+5-3*x", "Redueix: 2x − 6 + 5 − 3x",
  ["−x − 1", ("−2x", "ALG_TERMES_NO_SEMBLANTS"), ("5x − 1", "ALG_COEF_SIGNE"), ("−x + 11", "ALG_COEF_SIGNE")])
P(S, 3, "txt", None, "Es pot reduir més l'expressió x² + 3x?",
  ["No, x² i 3x no són termes semblants", ("Sí: 4x²", "ALG_TERMES_NO_SEMBLANTS"), ("Sí: 4x", "ALG_TERMES_NO_SEMBLANTS"), ("Sí: 3x³", "ALG_TERMES_NO_SEMBLANTS")])
P(S, 3, "ex", "2*x**2+5*x-x**2", "Redueix: 2x² + 5x − x²",
  ["x² + 5x", ("6x²", "ALG_TERMES_NO_SEMBLANTS"), ("6x", "ALG_TERMES_NO_SEMBLANTS"), ("3x² + 5x", "ALG_COEF_SIGNE")])

S = "alg.parentesis"
P(S, 1, "ex", "3*(x-2)", "Treu el parèntesi: 3(x − 2)",
  ["3x − 6", ("3x − 2", "ALG_DISTRIB_INCOMPLETA"), ("3x + 6", "ENT_DISTRIB_SIGNE"), ("x − 6", "ALG_DISTRIB_INCOMPLETA")])
P(S, 1, "ex", "-4*(2*x+1)", "Treu el parèntesi: −4(2x + 1)",
  ["−8x − 4", ("−8x + 1", "ALG_DISTRIB_INCOMPLETA"), ("−8x + 4", "ENT_DISTRIB_SIGNE"), ("8x − 4", "ENT_DISTRIB_SIGNE")])
P(S, 2, "ex", "-(2*x-5)", "Treu el parèntesi: −(2x − 5)",
  ["−2x + 5", ("−2x − 5", "ENT_MENYS_PARENTESI"), ("2x − 5", "ENT_MENYS_PARENTESI"), ("2x + 5", "ENT_MENYS_PARENTESI")])
P(S, 2, "ex", "7-(x+3)", "Treu el parèntesi i redueix: 7 − (x + 3)",
  ["4 − x", ("10 − x", "ENT_MENYS_PARENTESI"), ("4 + x", "ENT_MENYS_PARENTESI"), ("10 + x", "ENT_MENYS_PARENTESI")])
P(S, 3, "ex", "2*(x+1)-3*(x-4)", "Treu els parèntesis i redueix: 2(x + 1) − 3(x − 4)",
  ["−x + 14", ("−x − 10", "ENT_MENYS_PARENTESI"), ("−x + 6", "ALG_DISTRIB_INCOMPLETA"), ("5x − 10", "ALG_COEF_SIGNE")])
P(S, 3, "ex", "5*x-(3*x-2)+2*(x-1)", "Treu els parèntesis i redueix: 5x − (3x − 2) + 2(x − 1)",
  ["4x", ("4x − 4", "ENT_MENYS_PARENTESI"), ("4x + 1", "ALG_DISTRIB_INCOMPLETA"), ("10x", "ALG_COEF_SIGNE")])

S = "alg.eq.solucio"
P(S, 1, "txt", None, "És x = 3 solució de 2x + 1 = 7?",
  ["Sí: 2 · 3 + 1 = 7", ("No: 2 · 3 + 1 = 8", "GEN_CALCUL"), ("No: x hauria de ser 4", "EQ_SOLUCIO_UN_MEMBRE"), ("No es pot saber sense resoldre-la", "EQ_SOLUCIO_UN_MEMBRE")])
P(S, 1, "txt", None, "És x = 2 solució de 5x − 4 = 3x + 1?",
  ["No: el primer membre val 6 i el segon 7", ("Sí: el primer membre val 6", "EQ_SOLUCIO_UN_MEMBRE"),
   ("Sí: 5 · 2 − 4 = 6 i 3 · 2 = 6", "EQ_SOLUCIO_UN_MEMBRE"), ("No: el primer membre val 14", "GEN_CALCUL")])
P(S, 2, "txt", None, "Quin d'aquests nombres és solució de 4x − 3 = 9?",
  ["x = 3", ("x = 1,5", "EQ_TRANSPOSICIO_SIGNE"), ("x = 12", "EQ_AILLAMENT_INCOMPLET"), ("x = 6", "EQ_SOLUCIO_UN_MEMBRE")])
P(S, 2, "txt", None, "Quin d'aquests nombres és solució de x + 7 = 2x + 4?",
  ["x = 3", ("x = 11", "EQ_TRANSPOSICIO_SIGNE"), ("x = −3", "EQ_SIGNE_COEFICIENT"), ("x = 7", "EQ_SOLUCIO_UN_MEMBRE")])
P(S, 3, "txt", None, "És x = −2 solució de 3(x + 4) = 6?",
  ["Sí: 3 · (−2 + 4) = 3 · 2 = 6", ("No: 3 · (−2 + 4) = 18", "ENT_SIGNE_SUMA"), ("No: 3 · −2 + 4 = −2", "ALG_DISTRIB_INCOMPLETA"), ("No: una solució no pot ser negativa", "GEN_ALTRE")])
P(S, 3, "txt", None, "És x = −1 solució de 2 − (x − 3) = 6?",
  ["Sí: 2 − (−1 − 3) = 2 + 4 = 6", ("No: 2 − (−1 − 3) = −2", "ENT_MENYS_PARENTESI"), ("No: 2 − (−1 − 3) = 2 + 1 − 3 = 0", "ENT_MENYS_PARENTESI"), ("No: una solució no pot ser negativa", "GEN_ALTRE")])

# ───────────────────────────── Equacions ─────────────────────────────
S = "alg.eq1.un-pas"
P(S, 1, "eq", "x+5=2", "Resol: x + 5 = 2",
  ["x = −3", ("x = 7", "EQ_TRANSPOSICIO_SIGNE"), ("x = 3", "ENT_SIGNE_SUMA"), ("x = −7", "ENT_SIGNE_SUMA")])
P(S, 1, "eq", "x-4=-9", "Resol: x − 4 = −9",
  ["x = −5", ("x = −13", "EQ_TRANSPOSICIO_SIGNE"), ("x = 5", "ENT_SIGNE_SUMA"), ("x = 13", "ENT_SIGNE_SUMA")])
P(S, 2, "eq", "3*x=-12", "Resol: 3x = −12",
  ["x = −4", ("x = 4", "ENT_REGLA_SIGNES"), ("x = −15", "EQ_OPERACIO_INVERSA"), ("x = −36", "EQ_OPERACIO_INVERSA")])
P(S, 2, "eq", "4*x=6", "Resol: 4x = 6",
  ["x = 3/2", ("x = 2/3", "EQ_OPERACIO_INVERSA"), ("x = 2", "EQ_OPERACIO_INVERSA"), ("x = 24", "EQ_OPERACIO_INVERSA")])
P(S, 3, "eq", "x/2=4", "Resol: ½x = 4",
  ["x = 8", ("x = 2", "EQ_FRACCIO_COEF"), ("x = 7/2", "EQ_OPERACIO_INVERSA"), ("x = 1/8", "EQ_FRACCIO_COEF")])
P(S, 3, "eq", "x/3=-2", "Resol: x/3 = −2",
  ["x = −6", ("x = −2/3", "EQ_FRACCIO_COEF"), ("x = 6", "ENT_REGLA_SIGNES"), ("x = 1", "EQ_OPERACIO_INVERSA")])
P(S, 4, "eq", "-3=-x", "Resol: −3 = −x",
  ["x = 3", ("x = −3", "EQ_SIGNE_COEFICIENT"), ("x = 0", "EQ_X_SEGON_MEMBRE"), ("x = 6", "EQ_TRANSPOSICIO_SIGNE")])
P(S, 4, "eq", "12=4*x", "Resol: 12 = 4x",
  ["x = 3", ("x = 1/3", "EQ_OPERACIO_INVERSA"), ("x = 8", "EQ_OPERACIO_INVERSA"), ("x = 48", "EQ_OPERACIO_INVERSA")])
P(S, 5, "txt", None, "Per resoldre 5x = 20, quina operació fas als dos membres?",
  ["Dividir per 5", ("Restar 5", "EQ_OPERACIO_INVERSA"), ("Multiplicar per 5", "EQ_OPERACIO_INVERSA"), ("Dividir per 20", "EQ_OPERACIO_INVERSA")])
P(S, 5, "txt", None, "Per resoldre x − 7 = 3, quina operació fas als dos membres?",
  ["Sumar 7", ("Restar 7", "EQ_TRANSPOSICIO_SIGNE"), ("Dividir per 7", "EQ_OPERACIO_INVERSA"), ("Restar 3", "EQ_TRANSPOSICIO_SIGNE")])

S = "alg.eq1.dos-passos"
P(S, 1, "eq", "2*x-7=5", "Resol: 2x − 7 = 5",
  ["x = 6", ("x = −1", "EQ_TRANSPOSICIO_SIGNE"), ("x = 12", "EQ_AILLAMENT_INCOMPLET"), ("x = 10", "EQ_OPERACIO_INVERSA")])
P(S, 1, "eq", "3*x+4=-8", "Resol: 3x + 4 = −8",
  ["x = −4", ("x = −4/3", "EQ_TRANSPOSICIO_SIGNE"), ("x = −12", "EQ_AILLAMENT_INCOMPLET"), ("x = 4", "ENT_REGLA_SIGNES")])
P(S, 2, "eq", "5-2*x=11", "Resol: 5 − 2x = 11",
  ["x = −3", ("x = 3", "EQ_SIGNE_COEFICIENT"), ("x = 8", "EQ_TRANSPOSICIO_SIGNE"), ("x = 6", "EQ_AILLAMENT_INCOMPLET")])
P(S, 2, "eq", "-4*x+1=9", "Resol: −4x + 1 = 9",
  ["x = −2", ("x = 2", "EQ_SIGNE_COEFICIENT"), ("x = −5/2", "EQ_TRANSPOSICIO_SIGNE"), ("x = 8", "EQ_AILLAMENT_INCOMPLET")])
P(S, 3, "eq", "3=3-2*x", "Resol: 3 = 3 − 2x",
  ["x = 0", ("x = 3", "EQ_X_SEGON_MEMBRE"), ("x = −3", "EQ_X_SEGON_MEMBRE"), ("x = 1", "EQ_TRANSPOSICIO_SIGNE")])
P(S, 3, "eq", "5=2*x+5", "Resol: 5 = 2x + 5",
  ["x = 0", ("x = 5", "EQ_X_SEGON_MEMBRE"), ("x = 5/2", "EQ_TRANSPOSICIO_SIGNE"), ("x = 10", "EQ_TRANSPOSICIO_SIGNE")])
P(S, 4, "txt", None, "Un alumne ha fet: 3x + 2 = 11 → 3x = 11 + 2 → 3x = 13. On és l'error?",
  ["El 2 havia de passar restant: 3x = 11 − 2", ("No hi ha cap error", "EQ_TRANSPOSICIO_SIGNE"), ("Havia de dividir 11 per 3 primer", "EQ_OPERACIO_INVERSA"), ("11 + 2 no fa 13", "GEN_CALCUL")])
P(S, 4, "txt", None, "Un alumne ha fet: 4x − 5 = 7 → 4x = 7 − 5 → 4x = 2. On és l'error?",
  ["El −5 havia de passar sumant: 4x = 7 + 5", ("No hi ha cap error", "EQ_TRANSPOSICIO_SIGNE"), ("Havia de dividir 7 per 4 primer", "EQ_OPERACIO_INVERSA"), ("7 − 5 no fa 2", "GEN_CALCUL")])

S = "alg.eq1.dos-membres"
P(S, 1, "eq", "3*x-4=x+6", "Resol: 3x − 4 = x + 6",
  ["x = 5", ("x = 1", "EQ_TRANSPOSICIO_SIGNE"), ("x = 10", "EQ_AILLAMENT_INCOMPLET"), ("x = 5/2", "ALG_COEF_SIGNE")])
P(S, 1, "eq", "7-2*x=x+1", "Resol: 7 − 2x = x + 1",
  ["x = 2", ("x = 6", "EQ_AILLAMENT_INCOMPLET"), ("x = −6", "ALG_COEF_SIGNE"), ("x = 8/3", "EQ_TRANSPOSICIO_SIGNE")])
P(S, 2, "eq", "2*x+3+x=5*x-7", "Resol: 2x + 3 + x = 5x − 7",
  ["x = 5", ("x = 2", "ALG_COEF_SIGNE"), ("x = 10", "EQ_AILLAMENT_INCOMPLET"), ("x = −5", "EQ_SIGNE_COEFICIENT")])
P(S, 2, "eq", "4*x-1-x=2*x+6-3", "Resol: 4x − 1 − x = 2x + 6 − 3",
  ["x = 4", ("x = 2", "EQ_TRANSPOSICIO_SIGNE"), ("x = 10", "ALG_COEF_SIGNE"), ("x = −4", "EQ_SIGNE_COEFICIENT")])
P(S, 3, "txt", None, "Quantes solucions té 2x + 3 = 2x + 5?",
  ["Cap", ("Una: x = 0", "EQ_TIPUS_SOLUCIONS"), ("Infinites", "EQ_TIPUS_SOLUCIONS"), ("Una: x = 2", "EQ_TRANSPOSICIO_SIGNE")])
P(S, 3, "txt", None, "Quantes solucions té 3x − 1 = 3x − 1?",
  ["Infinites", ("Cap", "EQ_TIPUS_SOLUCIONS"), ("Una: x = 0", "EQ_TIPUS_SOLUCIONS"), ("Una: x = 1/3", "GEN_ALTRE")])

S = "alg.eq1.parentesis"
P(S, 1, "eq", "3*(x-2)=12", "Resol: 3(x − 2) = 12",
  ["x = 6", ("x = 14/3", "ALG_DISTRIB_INCOMPLETA"), ("x = 2", "EQ_TRANSPOSICIO_SIGNE"), ("x = 18", "EQ_AILLAMENT_INCOMPLET")])
P(S, 1, "eq", "2*(x+4)=x+3", "Resol: 2(x + 4) = x + 3",
  ["x = −5", ("x = −1", "ALG_DISTRIB_INCOMPLETA"), ("x = 5", "EQ_TRANSPOSICIO_SIGNE"), ("x = −11", "EQ_TRANSPOSICIO_SIGNE")])
P(S, 2, "eq", "10-(x+3)=2", "Resol: 10 − (x + 3) = 2",
  ["x = 5", ("x = −1", "ENT_MENYS_PARENTESI"), ("x = −5", "EQ_SIGNE_COEFICIENT"), ("x = 11", "EQ_TRANSPOSICIO_SIGNE")])
P(S, 2, "eq", "4*x-(2*x-6)=10", "Resol: 4x − (2x − 6) = 10",
  ["x = 2", ("x = 8", "ENT_MENYS_PARENTESI"), ("x = 4", "EQ_AILLAMENT_INCOMPLET"), ("x = 3", "ALG_COEF_SIGNE")])
P(S, 3, "eq", "2*(x-1)=3*(x-3)", "Resol: 2(x − 1) = 3(x − 3)",
  ["x = 7", ("x = −7", "EQ_SIGNE_COEFICIENT"), ("x = 2", "ALG_DISTRIB_INCOMPLETA"), ("x = 11", "EQ_TRANSPOSICIO_SIGNE")])
P(S, 3, "eq", "5*(x+1)-2=3*(x+3)", "Resol: 5(x + 1) − 2 = 3(x + 3)",
  ["x = 3", ("x = 6", "EQ_AILLAMENT_INCOMPLET"), ("x = 1", "ALG_DISTRIB_INCOMPLETA"), ("x = −3", "EQ_SIGNE_COEFICIENT")])

S = "alg.eq1.problemes"
P(S, 1, "txt", None, "«Un nombre i el seu triple sumen 48.» Quina equació ho expressa?",
  ["x + 3x = 48", ("3x = 48", "EQ_PLANTEIG"), ("x + 3 = 48", "ALG_TRADUCCIO_OPERACIO"), ("x · 3x = 48", "ALG_TRADUCCIO_OPERACIO")])
P(S, 1, "txt", None, "«La mare té 30 anys més que la filla, i entre les dues sumen 50.» Si x és l'edat de la filla, quina equació ho expressa?",
  ["x + (x + 30) = 50", ("x + 30 = 50", "EQ_PLANTEIG"), ("x + (x − 30) = 50", "EQ_PLANTEIG"), ("30x = 50", "ALG_TRADUCCIO_OPERACIO")])
P(S, 2, "txt", None, "Un llibre i un quadern costen 14 € entre tots dos, i el llibre costa 8 € més que el quadern. Quant costa el quadern?",
  ["3 €", ("11 €", "EQ_RESPOSTA_CONTEXT"), ("6 €", "EQ_AILLAMENT_INCOMPLET"), ("7 €", "EQ_PLANTEIG")])
P(S, 2, "txt", None, "Tres nombres consecutius sumen 51. Quin és el més gran?",
  ["18", ("16", "EQ_RESPOSTA_CONTEXT"), ("17", "EQ_RESPOSTA_CONTEXT"), ("48", "EQ_AILLAMENT_INCOMPLET")])
P(S, 3, "txt", None, "Resolent un problema d'edats surt x = −4. Què vol dir?",
  ["Que el plantejament o els càlculs tenen un error", ("Que la persona té 4 anys", "EQ_RESPOSTA_CONTEXT"), ("Que la persona encara no ha nascut i és correcte", "EQ_RESPOSTA_CONTEXT"), ("Que la persona té −4 anys", "EQ_RESPOSTA_CONTEXT")])
P(S, 3, "txt", None, "En un problema de repartir 3 pizzes entre amics, l'equació dona x = 7,5 amics. Què fas?",
  ["Revisar el plantejament: el nombre d'amics ha de ser enter", ("Respondre 7,5 amics", "EQ_RESPOSTA_CONTEXT"), ("Arrodonir a 8 sense mirar res", "EQ_RESPOSTA_CONTEXT"), ("Respondre 7 amics i mig", "EQ_RESPOSTA_CONTEXT")])

# ───────────────────────────── Sistemes ─────────────────────────────
S = "alg.sis.solucio"
P(S, 1, "txt", None, "Sistema: x + y = 5 i x − y = 1. És solució x = 3, y = 2?",
  ["Sí: compleix les dues equacions", ("No: només compleix la primera", "SIS_UNA_EQUACIO"), ("No: només compleix la segona", "SIS_UNA_EQUACIO"), ("Sí, però caldria x = 2, y = 3", "SIS_COORDENADES_INVERTIDES")])
P(S, 1, "txt", None, "Sistema: 2x + y = 7 i x − y = 5. És solució x = 2, y = 3?",
  ["No: compleix la primera però no la segona", ("Sí: compleix la primera", "SIS_UNA_EQUACIO"), ("Sí: compleix les dues", "SIS_UNA_EQUACIO"), ("No: no compleix cap de les dues", "GEN_CALCUL")])
P(S, 2, "sys", ("x+y=6", "2*x-y=3"), "Quina és la solució del sistema  x + y = 6,  2x − y = 3?",
  ["x = 3, y = 3", ("x = 1, y = 5", "SIS_UNA_EQUACIO"), ("x = 2, y = 1", "SIS_UNA_EQUACIO"), ("x = 4, y = 5", "SIS_UNA_EQUACIO")])
P(S, 2, "sys", ("x-y=2", "x+2*y=11"), "Quina és la solució del sistema  x − y = 2,  x + 2y = 11?",
  ["x = 5, y = 3", ("x = 3, y = 5", "SIS_COORDENADES_INVERTIDES"), ("x = 4, y = 2", "SIS_UNA_EQUACIO"), ("x = 1, y = 5", "SIS_UNA_EQUACIO")])
P(S, 3, "txt", None, "El parell x = 1, y = 4 compleix x + y = 5, però no compleix 3x − y = 2. És solució del sistema?",
  ["No: ha de complir les dues equacions", ("Sí: amb una n'hi ha prou", "SIS_UNA_EQUACIO"), ("Sí, si la primera és la més important", "SIS_UNA_EQUACIO"), ("Depèn de l'ordre de les equacions", "SIS_UNA_EQUACIO")])
P(S, 3, "txt", None, "Per què x = 0, y = 3 no és solució del sistema  x + y = 3,  x − y = 1?",
  ["Perquè 0 − 3 = −3, no 1", ("Perquè 0 + 3 no fa 3", "GEN_CALCUL"), ("Sí que és solució", "SIS_UNA_EQUACIO"), ("Perquè x no pot ser 0", "GEN_ALTRE")])

S = "alg.sis.substitucio"
P(S, 1, "txt", None, "Sistema: 3x + y = 7 i 2x − 5y = 1. Quina incògnita convé aïllar per substitució?",
  ["La y de la primera: y = 7 − 3x", ("La x de la segona: x = (1 + 5y)/2", "GEN_ALTRE"), ("La y de la segona: y = 2x − 1", "SIS_SUBSTITUCIO"), ("La x de la primera: x = 7 − y", "SIS_SUBSTITUCIO")])
P(S, 1, "txt", None, "Sistema: x − 2y = 1 i 4x + 3y = 15. Quina expressió s'obté en aïllar bé la x de la primera?",
  ["x = 1 + 2y", ("x = 1 − 2y", "EQ_TRANSPOSICIO_SIGNE"), ("x = 2y − 1", "EQ_TRANSPOSICIO_SIGNE"), ("x = (1 − 2y)/2", "EQ_OPERACIO_INVERSA")])
P(S, 2, "txt", None, "Has aïllat y = 7 − 3x de la primera equació. En quina equació l'has de substituir?",
  ["A la segona equació", ("A la mateixa primera equació", "SIS_SUBSTITUCIO"), ("A totes dues alhora", "SIS_SUBSTITUCIO"), ("Enlloc: ja tens la y", "EQ_AILLAMENT_INCOMPLET")])
P(S, 2, "eq", "2*x-5*(7-3*x)=1", "Substitueix y = 7 − 3x a 2x − 5y = 1. Quina x surt?",
  ["x = 36/17", ("x = −36", "SIS_SUBSTITUCIO"), ("x = −36/13", "ENT_DISTRIB_SIGNE"), ("x = −2", "EQ_TRANSPOSICIO_SIGNE")])
P(S, 3, "sys", ("y=x+1", "2*x+y=10"), "Resol per substitució: y = x + 1,  2x + y = 10",
  ["x = 3, y = 4", ("x = 4, y = 3", "SIS_COORDENADES_INVERTIDES"), ("x = 3, y = 2", "SIS_SEGONA_INCOGNITA"), ("x = 11/3, y = 14/3", "EQ_TRANSPOSICIO_SIGNE")])
P(S, 3, "sys", ("x=2*y", "x+y=12"), "Resol per substitució: x = 2y,  x + y = 12",
  ["x = 8, y = 4", ("x = 4, y = 8", "SIS_COORDENADES_INVERTIDES"), ("x = 6, y = 6", "SIS_UNA_EQUACIO"), ("x = 8, y = 16", "SIS_SEGONA_INCOGNITA")])

S = "alg.sis.reduccio"
P(S, 1, "sys", ("x+y=9", "x-y=3"), "Resol per reducció: x + y = 9,  x − y = 3",
  ["x = 6, y = 3", ("x = 3, y = 6", "SIS_COORDENADES_INVERTIDES"), ("x = 12, y = −3", "SIS_REDUCCIO_SUMA_RESTA"), ("x = 6, y = −3", "SIS_SEGONA_INCOGNITA")])
P(S, 1, "sys", ("3*x+2*y=12", "x-2*y=4"), "Resol per reducció: 3x + 2y = 12,  x − 2y = 4",
  ["x = 4, y = 0", ("x = 2, y = 3", "SIS_REDUCCIO_SUMA_RESTA"), ("x = 4, y = 2", "SIS_SEGONA_INCOGNITA"), ("x = 0, y = 4", "SIS_COORDENADES_INVERTIDES")])
P(S, 2, "txt", None, "Sistema: x + 2y = 8 i 3x − y = 3. Per eliminar la y, per quant multipliques la segona equació?",
  ["Per 2, i després sumes", ("Per 2, i després restes", "SIS_REDUCCIO_SUMA_RESTA"), ("Per −2, i després sumes", "SIS_REDUCCIO_SUMA_RESTA"), ("Per 3, i després restes", "GEN_ALTRE")])
P(S, 2, "sys", ("2*x+3*y=13", "x+y=5"), "Resol per reducció: 2x + 3y = 13,  x + y = 5",
  ["x = 2, y = 3", ("x = 3, y = 2", "SIS_COORDENADES_INVERTIDES"), ("x = 2, y = 9", "SIS_REDUCCIO_UN_MEMBRE"), ("x = 8, y = −3", "SIS_SEGONA_INCOGNITA")])
P(S, 3, "txt", None, "Un alumne multiplica per 3 l'equació x − y = 2 i escriu 3x − 3y = 2. On és l'error?",
  ["També havia de multiplicar el 2: 3x − 3y = 6", ("No hi ha cap error", "SIS_REDUCCIO_UN_MEMBRE"), ("Havia de multiplicar només la x", "SIS_REDUCCIO_UN_MEMBRE"), ("Havia de sumar 3 a cada terme", "GEN_ALTRE")])
P(S, 3, "txt", None, "Un alumne vol eliminar la x de  x + y = 7  i  x − y = 1  i les suma: 2x = 8. Ha eliminat la x?",
  ["No: per eliminar la x les havia de restar", ("Sí: ja ha eliminat la x", "SIS_REDUCCIO_SUMA_RESTA"), ("Sí, però s'ha equivocat en el 8", "GEN_CALCUL"), ("No: havia de multiplicar-les primer", "SIS_REDUCCIO_UN_MEMBRE")])

S = "alg.sis.grafic"
P(S, 1, "txt", None, "Les rectes y = x + 1 i y = −x + 5 es tallen al punt (2, 3). Quina és la solució del sistema que formen?",
  ["x = 2, y = 3", ("x = 3, y = 2", "SIS_COORDENADES_INVERTIDES"), ("x = 1, y = 5", "GEN_ALTRE"), ("No té solució", "SIS_TIPUS")])
P(S, 1, "txt", None, "Dues rectes es tallen al punt (−1, 4). Què vol dir per al sistema de les seves equacions?",
  ["La solució és x = −1, y = 4", ("La solució és x = 4, y = −1", "SIS_COORDENADES_INVERTIDES"), ("No té solució", "SIS_TIPUS"), ("Té dues solucions: −1 i 4", "GEN_ALTRE")])
P(S, 2, "txt", None, "Les dues rectes d'un sistema són paral·leles i no es tallen. Quantes solucions té?",
  ["Cap", ("Una", "SIS_TIPUS"), ("Infinites", "SIS_TIPUS"), ("Dues", "GEN_ALTRE")])
P(S, 2, "txt", None, "Les dues equacions d'un sistema dibuixen la mateixa recta. Quantes solucions té?",
  ["Infinites", ("Cap", "SIS_TIPUS"), ("Una", "SIS_TIPUS"), ("Dues", "GEN_ALTRE")])
P(S, 3, "txt", None, "Com són les rectes del sistema  y = 2x + 1,  y = 2x − 3?",
  ["Paral·leles: el sistema no té solució", ("Es tallen en un punt", "SIS_TIPUS"), ("Són la mateixa recta", "SIS_TIPUS"), ("Perpendiculars", "GEN_ALTRE")])
P(S, 3, "txt", None, "Com són les rectes del sistema  x + y = 4,  2x + 2y = 8?",
  ["La mateixa recta: infinites solucions", ("Paral·leles: cap solució", "SIS_TIPUS"), ("Es tallen en un sol punt", "SIS_TIPUS"), ("Perpendiculars", "GEN_ALTRE")])

S = "alg.sis.problemes"
P(S, 1, "txt", None, "«En una granja hi ha gallines (x) i conills (y): 20 caps i 56 potes.» Quin sistema ho expressa?",
  ["x + y = 20,  2x + 4y = 56", ("x + y = 56,  2x + 4y = 20", "EQ_PLANTEIG"), ("x + y = 20,  4x + 2y = 56", "EQ_PLANTEIG"), ("2x + 4y = 20,  x + y = 56", "EQ_PLANTEIG")])
P(S, 1, "txt", None, "«Dos nombres sumen 30 i el primer és el doble del segon.» Quin sistema ho expressa?",
  ["x + y = 30,  x = 2y", ("x + y = 30,  y = 2x", "EQ_PLANTEIG"), ("x · y = 30,  x = 2y", "ALG_TRADUCCIO_OPERACIO"), ("x + y = 30,  x = y + 2", "ALG_TRADUCCIO_OPERACIO")])
P(S, 2, "txt", None, "Amb 20 caps i 56 potes entre gallines i conills, quants conills hi ha?",
  ["8 conills", ("12 conills", "SIS_COORDENADES_INVERTIDES"), ("14 conills", "EQ_PLANTEIG"), ("16 conills", "GEN_CALCUL")])
P(S, 2, "txt", None, "3 entrades d'adult i 2 d'infant costen 34 €; 1 d'adult i 1 d'infant, 13 €. Quant costa l'entrada d'infant?",
  ["5 €", ("8 €", "SIS_COORDENADES_INVERTIDES"), ("13 €", "EQ_RESPOSTA_CONTEXT"), ("6,80 €", "EQ_PLANTEIG")])
P(S, 3, "txt", None, "Resolent el problema de les gallines i els conills surt x = 12, y = 8,5. Què fas?",
  ["Revisar-ho: no hi pot haver mig conill", ("Respondre 8,5 conills", "EQ_RESPOSTA_CONTEXT"), ("Arrodonir a 9 conills sense revisar res", "EQ_RESPOSTA_CONTEXT"), ("Respondre 12 conills", "SIS_COORDENADES_INVERTIDES")])
P(S, 3, "txt", None, "Has trobat que el quadern costa 3 € i el llibre 11 €. Com comproves la solució?",
  ["Mires que 3 + 11 = 14 i que 11 és 8 més que 3", ("Mires només que 3 + 11 = 14", "SIS_UNA_EQUACIO"), ("No cal comprovar-la", "SIS_UNA_EQUACIO"), ("Mires que 11 − 3 = 8", "SIS_UNA_EQUACIO")])


# Sanity checks on the hand-written word problems (the "txt" kind is not verified above).
def _verify_problems():
    a = solve([Eq(x + y, 14), Eq(x - y, 8)], [x, y]); assert a[y] == 3          # quadern 3 €
    n = solve(Eq(x + x + 1 + x + 2, 51), x)[0]; assert n + 2 == 18              # consecutius
    g = solve([Eq(x + y, 20), Eq(2 * x + 4 * y, 56)], [x, y]); assert g[y] == 8   # 8 conills
    e = solve([Eq(3 * x + 2 * y, 34), Eq(x + y, 13)], [x, y]); assert e[y] == 5   # infant 5 €
    assert solve(Eq(2 * x - 5 * (7 - 3 * x), 1), x)[0] == Rational(36, 17)


def main():
    _verify_problems()
    skills = json.load(open(os.path.join(ROOT, "content", "skills.json"), encoding="utf8"))["skills"]
    for s in skills:
        for c in range(1, len(s["checks"]) + 1):
            n = sum(1 for q in ALL if q["skill"] == s["id"] and q["check"] == c)
            assert n >= 2, f"{s['id']} check {c}: only {n} questions"
    os.makedirs(os.path.join(ROOT, "content", "probes"), exist_ok=True)
    out = {"schema": 1,
           "note": "Generated by tools/preguntes.py. Do not edit by hand. options[0] is correct; the page shuffles them.",
           "probes": ALL}
    with open(os.path.join(ROOT, "content", "probes", "prototip.json"), "w", encoding="utf8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
        f.write("\n")
    auto = sum(q["auto"] for q in ALL)
    print(f"Tot correcte: {len(ALL)} preguntes ({auto} comprovades amb sympy, {len(ALL) - auto} conceptuals).")


if __name__ == "__main__":
    main()
