/**
 * @description       : Serviço para calcular e gerenciar a saúde das contas.
 *                      Implementa regras de negócio relacionadas à avaliação
 *                      de saúde e performance de contas.
 *
 * @author            : Leandro Augusto M. Rocha
 * @createdDate       : 2026-12-22
 * @lastModifiedBy    : Leandro Augusto M. Rocha
 * @lastModifiedDate  : 2026-12-22
 *
 * @group             : Account Management
 * @version           : 1.0
 *
 * @changeHistory     :
 * ------------------------------------------------------------------
 * Versão | Data       | Autor                      | Descrição
 * ------------------------------------------------------------------
 * 1.0    | 2026-12-22 | Leandro Augusto M. Rocha  | Criação inicial da classe
 * ------------------------------------------------------------------
 */

/**
* Regra de Negócio: calcula a saúde de uma conta.
* Lição: a lógica fica em uma classe de serviço, não no componente nem no controller. 
*/

public with sharing class AccountHealthService {

    public class HealthResult {
        @AuraEnabled public Id accountId;
        @AuraEnabled public String accountName;
        @AuraEnabled public Integer openOpportunities;
        @AuraEnabled public Integer openCases;
        @AuraEnabled public Integer score;
        @AuraEnabled public String status;
    }

    public static HealthResult calculate(Id accountId) {
        if (accountId == null) {
            throw new IllegalArgumentException('AccountId é obrigatório');
        }

        //SOQL em lista (não em variável única) evita QueryException quando não há linhas.
        List<Account> accounts = [Select Id, Name FROM Account WHERE Id =: accountId WITH USER_MODE LIMIT 1];
        if (accounts.isEmpty()){
            throw new IllegalArgumentException('Conta não encontrada ou sem acesso');
        }

        //Count() retorna um Integer direto, sem loop: eficiente e seguro contra limites.
        Integer openOpps = [SELECT COUNT() FROM Opportunity WHERE AccountId = :accountId AND IsClosed = false WITH USER_MODE];
        Integer openCases = [SELECT COUNT() FROM Case WHERE AccountId = :accountId AND IsClosed = false WITH USER_MODE];

            HealthResult result = new HealthResult();
            result.accountId = accountId;
            result.accountName = accounts[0].Name;
            result.openOpportunities = openOpps;
            result.openCases = openCases;
            result.score = calculateScore(openOpps, openCases);
            result.status = statusFor(result.score);
            return result;
    }

    /** Função pura: fácil de testar sem gravar dados. Regra: -15 por caso aberto, -20 sem oportunidade */
    public static integer calculateScore(Integer openOpps, Integer openCases){
        Integer score = 100 - (openCases * 15);
        if(openOpps == 0){
            score -= 20;
        }
        return Math.max(0, Math.min(100, score));
    }

    public static string statusFor (Integer score){
        if (score >= 70){
            return 'Saudável';
        } else if (score >= 40) {
            return 'Atenção';
        }
        return 'Crítico';

    }
}