/**
 * @description       : Componente LWC responsável por exibir informações
 *                      sobre a saúde de uma conta Salesforce, permitindo
 *                      consultar indicadores e gerar um resumo utilizando IA.
 *
 * @author            : Leandro Augusto M. Rocha
 * @group             : Account
 * @last modified on  : 22/12/2026
 * @last modified by  : Leandro Augusto M. Rocha
 *
 * Funcionalidades:
 * - Obtém automaticamente o ID da conta através do recordId.
 * - Consulta os indicadores de saúde da conta via Apex.
 * - Gera um resumo da conta utilizando Inteligência Artificial.
 * - Controla o estado de carregamento durante a geração do resumo.
 * - Trata e exibe erros das consultas Apex.
 *
 * Classe Apex utilizada:
 * - AccountHealthController
 *
 * Métodos Apex:
 * - getHealth
 * - getAiSummary
 */

import { LightningElement, api, wire } from 'lwc';
import getHealth from '@salesforce/apex/AccountHealthController.getHealth';
import getAiSummary from '@salesforce/apex/AccountHealthController.getAiSummary';

export default class AccountHealthCard extends LightningElement{
    // preenchido automaticamente pelo Salesforce na página do registro.
    @api recordId;

    aiSummary;
    aiError;
    isLoadingAi = false;

    // @wire chama Apex sozinho sempre que recordId mudar.
    @wire(getHealth, {accountId: '$recordId'}) health;

    get hasError(){
        return Boolean(this.health.error || this.aiError);
    }

    get errorMessage(){
        const err = this.health.error || this.aiError;
        return err?.body?.message || 'Erro Inesperado.';
    }

    async handleSummary(){
        this.isLoadingAi = true;
        this.aiError = undefined;
        try{
            this.aiSummary = await getAiSummary({accountId: this.recordId});
        } catch (error){
            this.aiError = error;
        } finally{
            this.isLoadingAi = false;
        }
    }
}