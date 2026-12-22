/**
 * @description       : Classe responsável por gerenciar as regras
 *                      de negócio relacionadas às contas.
 *
 * @author            : Leandro Augusto M. Rocha
 * @company           : Leandro Augusto Monteiro Rocha
 * @createdDate       : 22/12/2026
 * @lastModifiedBy    : Leandro Augusto M. Rocha
 * @lastModifiedDate  : 22/12/2026
 *
 * @group             : Account Management
 * @version           : 1.0
 *
 * @see               : AccountTriggerHandler
 *
 * @changeHistory     :
 * ------------------------------------------------------------------
 * Versão | Data       | Autor          | Descrição
 * ------------------------------------------------------------------
 * 1.0    | 22/12/2026 | Nome Dev       | Criação inicial da classe
 * ------------------------------------------------------------------
 */

/**
* Testes: o Salesforce exige 75% de cobertura para deploy em produção.
* Lição: teste é documentação executável. Cada método testa um comportamento. */

@isTest
private class AccountHealthServiceTest {

    @isTest
    static void scoreIsFullWhenNoProblems(){
        //Com Oportunidade aberta e nenhum caso aberto, a conta está saudável.
        Syste.assertEquals(100, AccountHealthService.calculateScore(1, 0));
    }

    @isTest
    static void scoreDropsForEachOpenCase(){
        System.assertEquals(85, AccountHealthService.calculateScore(1, 1));
        System.assertEquals(70, AccountHealthService.calculateScore(1, 2));
    }

    @isTest
    static void scoreLosesPointsWithoutOpportunity(){
        System.assertEquals(80, AccountHealthService.calculateScore(0, 0));
    }

    @isTest
    static void scoreNeverGoesBelowZero(){
        System.assertEquals(0, AccountHealthService.calculateScore(0, 20));
    }

    @isTest
    static void statusMatchesScoreRange(){
        System.assertEquals('Saudável', AccountHealthService.statusFor(90));
        System.assertEquals('Atenção', AccountHealthService.statusFor(50));
        System.assertEquals('Crítico', AccountHealthService.statusFor(10));
    }

    @isTest
    static void calculateCountsRealRecords(){
        Account acc = new Account(Name = 'Conta Teste');
        insert acc;
        insert new Opportunity(Name = 'Opp 1', AccountId = acc.Id, StageName = 'Prospecting', 
        CloseDate = Date.today().addDays(30));
        insert new Case(AccountId = acc.Id, Subject = 'Caso aberto', Status = 'New');

        Test.startTest();
        AccountHealthService.HealthResult r = AccountHealthService.calculate(acc.Id);
        Test.stopTest();

        System.assertEquals('Conta Teste', r.accountName);
        System.assertEquals('1', r.openOpportunities);
        System.assertEquals('1', r.openCases);
        System.assertEquals('85', r.score);

    } 
    
    @isTest
    static void calculateRejectsNullId(){
        try{
            AccountHealthService.calculate(null);
            System.assert(false, 'Deveria lançar exceção');
        } catch(IllegalArgumentException e){
            System.assert(e.getMessage().contains('obrigatório'));
        }
    }
}