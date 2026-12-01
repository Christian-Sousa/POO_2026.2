"use strict";
class Jogador {
    _id;
    _nome;
    _vida;
    _forcaAtaque;
    constructor(id, nome, vida, forcaAtaque) {
        this._id = id;
        this._nome = nome;
        this._vida = Jogador.normalizarLimite(vida);
        this._forcaAtaque = Jogador.normalizarPositivo(forcaAtaque);
    }
    get id() {
        return this._id;
    }
    get nome() {
        return this._nome;
    }
    //↓ set não aceita tipo de retorno
    set nome(novoNome) {
        this._nome = novoNome;
    }
    get vida() {
        return this._vida;
    }
    get forcaAtaque() {
        return this._forcaAtaque;
    }
    atacar(adversario) {
        adversario.receberDano(this.forcaAtaque);
    }
    receberDano(dano) {
        if (dano <= 0)
            return;
        this._vida = Jogador.normalizarLimite(this._vida - dano);
    }
    estaVivo() {
        if (this.vida > 0) {
            return true;
        }
        return false;
    }
    recuperarVida(quantidade) {
        if (quantidade <= 0)
            return;
        this._vida = Jogador.normalizarLimite(this._vida + quantidade);
    }
    atualizarForcaAtaque(novaForca) {
        this._forcaAtaque = Jogador.normalizarPositivo(novaForca);
    }
    // para que a vida deve estar sempre entre 0 e 100.
    static normalizarLimite(valor) {
        if (Number.isNaN(valor))
            return 0;
        return Math.min(100, Math.max(0, valor));
    }
    // para que a forca de ataque seja sempre > 0.
    static normalizarPositivo(valor) {
        if (Number.isNaN(valor) || valor <= 0)
            return 1;
        return valor;
    }
    resumo() {
        return `ID: ${this.id} | Nome: ${this.nome} | Vida: ${this.vida} | Ataque: ${this.forcaAtaque}`;
    }
}
class Guerreiro extends Jogador {
    _ataqueBonus;
    constructor(id, nome, vida, forcaAtaque, ataqueBonus) {
        super(id, nome, vida, forcaAtaque);
        this._ataqueBonus = Jogador.normalizarPositivo(ataqueBonus);
    }
    get ataqueBonus() {
        return this._ataqueBonus;
    }
    set ataqueBonus(valor) {
        if (valor < 0)
            return;
        this._ataqueBonus = valor;
    }
    // Sobrescreve o método atacar de Jogador
    atacar(alvo) {
        // Executa primeiro o ataque comum definido em Jogador
        super.atacar(alvo);
        // Executa em seguida o ataque bônus (ex.: apenas se o alvo ainda estiver vivo)
        if (alvo.vida > 0) {
            alvo.receberDano(this._ataqueBonus);
        }
    }
    resumo() {
        return `${super.resumo()} | Bônus: +${this.ataqueBonus}`;
    }
}
class Mago extends Jogador {
    _mana;
    constructor(id, nome, vida, forcaAtaque, mana) {
        super(id, nome, vida, forcaAtaque);
        this._mana = Jogador.normalizarLimite(mana);
    }
    get mana() {
        return this._mana;
    }
    set mana(novaMana) {
        this._mana = novaMana;
    }
    atacar(alvo) {
        if (this.mana >= 10) {
            alvo.receberDano(this.forcaAtaque * 2);
            this._mana -= 10;
        }
        else {
            super.atacar(alvo);
        }
    }
    resumo() {
        return `${super.resumo()} | Mana: ${this.mana}`;
    }
}
class Jogo {
    _jogadores = [];
    incluir(jogador) {
        if (this.consultar(jogador.id) === null) {
            this._jogadores.push(jogador);
            return true;
        }
        return false;
    }
    consultar(id) {
        for (let j of this._jogadores) {
            if (j.id === id) {
                return j;
            }
        }
        return null;
    }
    excluir(id) {
        const jogador = this.consultar(id);
        if (jogador === null) {
            return false;
        }
        const indice = this._jogadores.indexOf(jogador);
        this._jogadores.splice(indice, 1);
        return true;
    }
    batalhar(idAtacante, idAdversario) {
        if (idAtacante === idAdversario)
            return;
        const jogadorAtacante = this.consultar(idAtacante);
        const jogadorAdversario = this.consultar(idAdversario);
        if (!jogadorAtacante || !jogadorAdversario)
            return;
        if (jogadorAtacante.estaVivo() && jogadorAdversario.estaVivo()) {
            jogadorAtacante.atacar(jogadorAdversario);
        }
    }
    recuperarMana(id, valor) {
        if (valor <= 0)
            return;
        const jogadorConsultado = this.consultar(id);
        if (!jogadorConsultado)
            return;
        if (jogadorConsultado instanceof Mago) {
            jogadorConsultado.mana = Jogador.normalizarLimite(jogadorConsultado.mana + valor);
        }
    }
    contarJogadoresVivos() {
        let counter = 0;
        for (let j of this._jogadores) {
            if (j.estaVivo()) {
                counter++;
            }
        }
        return counter;
    }
    listarJogadoresVivos() {
        let jogadoresVivos = [];
        for (let j of this._jogadores) {
            if (j.estaVivo()) {
                jogadoresVivos.push(j);
            }
        }
        return jogadoresVivos;
    }
    consultarMaisForte() {
        const vivos = this.listarJogadoresVivos();
        if (vivos.length === 0)
            return null;
        const primeiroVivo = vivos[0];
        if (!primeiroVivo)
            return null;
        let maisForte = primeiroVivo;
        for (let i = 1; i < vivos.length; i++) {
            const candidato = vivos[i];
            if (candidato && candidato.forcaAtaque > maisForte.forcaAtaque) {
                maisForte = candidato;
            }
        }
        return maisForte;
    }
}
let jogador = new Jogador(1, "Sir Arthur", 100, 15);
let guerreiro = new Guerreiro(2, "Thor", 100, 20, 10);
let mago = new Mago(3, "Merlin", 100, 15, 20);
let jogo = new Jogo();
console.log(jogo.incluir(jogador));
console.log(jogo.incluir(guerreiro));
console.log(jogo.incluir(mago));
jogo.batalhar(1, 2);
jogo.batalhar(2, 3);
jogo.batalhar(3, 1);
jogo.batalhar(3, 1);
jogo.batalhar(3, 1);
jogo.batalhar(2, 1);
jogo.batalhar(1, 2);
console.log("\nQuant. de jogadores vivos: ", jogo.contarJogadoresVivos());
jogo.recuperarMana(3, 30);
const vivos = jogo.listarJogadoresVivos();
console.log("\n--- Jogadores Vivos ---");
console.log(vivos.length > 0 ? vivos.map(j => j.resumo()).join("\n") : "Nenhum jogador vivo.");
const jogadorMaisForte = jogo.consultarMaisForte();
console.log("\n--- Jogador Mais Forte ---");
console.log(jogadorMaisForte?.resumo());
let guerreiro2 = new Guerreiro(2, "Spike", 100, 20, 10);
console.log('\n', jogo.incluir(guerreiro2));
jogo.recuperarMana(2, 50);
console.log("\n--- Jogadores Vivos ---");
console.log(vivos.length > 0 ? vivos.map(j => j.resumo()).join("\n") : "Nenhum jogador vivo.");
