"""Fonte dos roteiros dos episódios 2 e 3 do Número Errado: gera epNN/roteiro_ne.json (frases, vozes, pausas) e os textos para gravação."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
EP = {
 "ep02": {"titulo": "O Chá de Domingo", "narrador": "dav", "cauda": 3.2, "duracao_max": 110, "linhas": [
  ("D01", "dav", "Duas e catorze da manhã. Um áudio de uma mulher que eu não conheço.", 0.0),
  ("D02", "dav", "Quarenta e um segundos. Ela falava de chá.", 0.35),
  ("C1", "car", "Oi, Má! É a Carol. O chá de domingo não vai dar. O Rui disse que vai chover, e eu estou sem guarda-chuva. De novo. Beijo, tá?", 0.5),
  ("D03", "dav", "Olhei pela janela. Não havia uma nuvem.", 0.55),
  ("D04", "dav", "Ela dizia chover sorrindo. Do jeito de quem sorri com os dentes apertados.", 0.4),
  ("D05", "dav", "Escrevi: acho que você errou o número.", 0.6),
  ("D06", "dav", "Visto. Nenhuma resposta.", 0.6),
  ("C2", "car2", "Má... se for você, a palavra é guarda-chuva. Rua dos Jacarandás, oitenta e dois. Apartamento três. Eu só preciso que alguém saiba.", 1.6),
  ("D07", "dav", "Não era a Má. Era eu.", 0.8),
  ("D08", "dav", "Eu podia dormir e fingir que era engano. Ou ligar.", 0.5),
  ("D09", "dav", "Liguei para o cento e noventa. Passei o endereço e a palavra: guarda-chuva.", 0.6),
  ("D10", "dav", "Depois escrevi para ela: eu estou aqui. Não precisa responder. Eu fico.", 0.6),
  ("D11", "dav", "Fiquei até as cinco, olhando o visto azul.", 0.55),
  ("D12", "dav", "Às sete e dois, um áudio.", 1.0),
  ("C3", "car", "Oi... é a Carol. Eu estou na casa da minha irmã. Eu não sei o seu nome. Obrigada por ficar.", 0.6),
  ("D13", "dav", "Eu nunca soube o sobrenome dela. Ela nunca soube o meu.", 0.8),
  ("D14", "dav", "Número errado. Hora certa.", 0.9)]},
 "ep03": {"titulo": "O Café Ruim", "narrador": "jor", "cauda": 3.2, "duracao_max": 110, "linhas": [
  ("J01", "jor", "Quatro e doze da manhã. Último ônibus da linha, vazio, e um áudio de dois minutos.", 0.0),
  ("J02", "jor", "De uma mulher que eu nunca vi, falando com um tal de Antônio.", 0.35),
  ("I1", "iv", "Antônio, é a Ivone. Eles disseram que hoje você não acorda. Depois das oito não deixam eu entrar. Hospital Santa Luzia, UTI, leito sete. Eu fiz o seu café. Ficou ruim. Acorda pra me dizer que ficou ruim.", 0.5),
  ("J03", "jor", "Não era para mim. Eu só dirijo.", 0.6),
  ("J04", "jor", "Mas o Santa Luzia fica a quatro quarteirões da minha rota.", 0.45),
  ("J05", "jor", "Eu podia seguir o horário. Ou desviar.", 0.5),
  ("J06", "jor", "Desviei.", 0.7),
  ("J07", "jor", "A enfermeira da noite olhou para a minha farda e para o celular na minha mão.", 0.7),
  ("J08", "jor", "Eu disse: tenho um recado da esposa dele. Ela fez café, ficou ruim.", 0.5),
  ("J09", "jor", "Ela deixou. Cinco minutos.", 0.6),
  ("J10", "jor", "Encostei o celular no ouvido dele e apertei o play.", 0.6),
  ("I2", "iv", "Acorda pra me dizer que ficou ruim.", 0.5),
  ("J11", "jor", "O aparelho, que fazia um bipe lento, começou a acelerar.", 0.7),
  ("J12", "jor", "Às seis, uma mensagem.", 1.0),
  ("J13", "jor", "Eu não sabia que dava para rir e chorar dentro de um ônibus.", 2.2),
  ("J14", "jor", "Número errado. Ônibus certo.", 0.9)]},
}
for ep, d in EP.items():
    frases = [{"id": i, "voz": v, "texto": t} for i, v, t, _ in d["linhas"]]
    linha = [{"id": i, "pausa": p} for i, v, t, p in d["linhas"]]
    json.dump({"titulo": d["titulo"], "narrador": d["narrador"], "duracao_max": d["duracao_max"], "cauda": d["cauda"], "frases": frases, "linha_do_tempo": linha}, open(os.path.join(D, ep, "roteiro_ne.json"), "w"), ensure_ascii=False, indent=1)
    palavras = sum(len(t.split()) for _, v, t, _ in d["linhas"]); print(ep, d["titulo"], "frases", len(frases), "palavras", palavras)
