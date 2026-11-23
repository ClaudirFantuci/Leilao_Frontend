import BaseService from './BaseService';

class AutenticacaoService extends BaseService {
    constructor() { super('/autenticacao'); }

    enviar(acao, dados) { return this.api.post(this.endPoint + '/' + acao, dados); }
    sessao() { return this.api.get(this.endPoint + '/sessao'); }
}

export default new AutenticacaoService();
