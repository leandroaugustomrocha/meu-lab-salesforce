/**
 * @description       : Testes unitários para o serviço AiSummaryService.
 *                      Valida a integração com a API Claude usando mocks HTTP
 *                      para evitar callouts reais durante os testes.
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

 // Testa a chamada externa sem chamar a IA de verdade, usando HttpCalloutMock.
 // Lição: nunca faça callout real em teste, simule a resposta

 @isTest
 private class AiSummaryServiceTest{
    private class MockOK implements HttpCalloutMock{
        public HttpResponse respond(HttpRequest req){
            HttpResponse res = new HttpResponse();
            res.setStatusCode(200);
            res.setHeader('Content-Type', 'application/json');
            res.setBody('{"content":[{"type":"text","text":"Conta Saudável. "}]}');
            return res;
        }
    }

    private class MockError implements HttpCalloutMock{
        public HttpResponse respond(HttpRequest req){
            HttpResponse res = new HttpResponse();
            res.setStatusCode(500);
            res.setBody('{"error", "boom"}');
            return res;
        }
    }

    private static AccountHealthService.HealthResult sampleHealth(){
        AccountHealthService.HealthResult h = new AccountHealthService.HealthResult();
        h.accountName = 'Acme';
        h.score = 90;
        h.status = 'Saudável';
        h.openOpportunities = 2;
        h.openCases = 0;
        return h;
    }

    @isTest
    static void summarizeReturnTextFromApi(){
        Test.setMock(HttpCalloutMock.class, new MockOk());
        Test.startTest();
        String result = AiSummaryService.summarize(sampleHealth());
        Test.stopTest();
        System.assertEquals('Conta Saudável', result);
    }

    @isTest
    static void summarizeThrowsOnHttpError(){
        Test.setMock(HttpCalloutMock.class, new MockError());
        try{
            Test.startTest();
        String result = AiSummaryService.summarize(sampleHealth());
        Test.stopTest();
        System.assert(false, 'Deveria lançar CalloutException');
        } catch (CalloutException e){
            System.assert(e.getMessage().contains('500'));
        }
    }
    
    @isTest
    static void extractTextRejectsEmptyContent(){
        try{
            AiSummaryService.extractText('{"content" : []}');
        System.assert(false, 'Deveria lançar exceção');
        } catch (CalloutException e){
            System.assert(e.getMessage().contains('vazia'));
        }
    }
 }