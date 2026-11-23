import api from '../config/axiosConfig';

export default class BaseService {
    constructor(endPoint) {
        this.endPoint = endPoint;
        this.api = api;
    }

    inserir(dados) { return this.api.post(this.endPoint, dados); }
    alterar(dados) { return this.api.put(this.endPoint + '/' + dados.id, dados); }
    excluir(id) { return this.api.delete(this.endPoint + '/' + id); }
    buscar() { return this.api.get(this.endPoint); }
    buscarPorId(id) { return this.api.get(this.endPoint + '/' + id); }
}
