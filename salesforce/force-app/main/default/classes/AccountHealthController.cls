/**
 * @description       : Controller Apex para gerenciar interações entre LWC e serviços.
 *                      Funciona como ponte entre componentes Lightning Web Components
 *                      e a lógica de negócio, delegando processamento aos serviços.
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
* Ponte entre o LWC (Javascript e o Apex)
* Lição: o controller só recebe, chama o serviço e devolve. sem regra de negócio aqui. 
*/

public with sharing class AccountHealthController{
    // cacheable = true: o LWC pode usar o @wire e o resultado fica em cache no navegador.
    @AuraEnabled(cacheable=true)
    public static AccountHealthService.HealthResult getHealth(Id accountId){
        try{
            return AccountHealthService.calculate(accountId);
        } catch (Exception e){
            throw new AuraHandledException(e.getMessage());
        }
    }

    // sem cacheable: chamada à IA tem efeito externo e custo; não deve ser cacheada.
    @AuraEnabled
    public static String getAiSummary(Id accountId){
        try{
            AccountHealthService.HealthResult health = AccountHealthService.calculate(accountId);
            return AiSummaryService.summarize(health);
        } catch (Exception e){
            throw new AuraHandledException(e.getMessage());
        }
    }
}