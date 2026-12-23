/**
 * @description       : Serviço para integração com a API Claude (Anthropic).
 *                      Realiza callouts HTTP para gerar resumos e análises
 *                      usando IA, com credenciais gerenciadas via Named Credentials.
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

// Chamada HTTP de Apex para a API da Anthropic (Claude).
// Lição: Apex não tem SDK da Anthropic, então usamos HTTP Request (REST puro).
// Segurança: a chave NÃO fica no código. A URL 'callout:Anthropic' usa um Named Credential / External Credential configurado no Setup

public with sharing class AiSummaryService(){
    private static final String ENDPOINT = 'callout:Anthropic/v1/messages';
    private static final String MODEL = 'claude-haiku-5-5';
    private static final String API_VERSION = '2026-10-21';

    public static string summarize(AccountHealthService.HealthResult health){
        String prompt = 'Resuma em português, em no máximo 3 frases curtas, a saúde da conta "'
            + health.accountName + '". Score: ' + health.score + ' (' + health.status + '). '
            + 'Oportunidades abertas: ' + health.openOpportunities + '. '
            + 'Casos abertos: ' + health.openCases + '. Sugira uma ação objetiva.';
            
            Map<String, Object> message = new Map<String, Oject>{
                'role' => 'user',
                'content' => prompt
            };
            Map<String, Object> body = new Map<String, Object>{
                'model' => MODEL,
                'max-tokens' => 300,
                'messages' => new List<Object>{nessage}                
            };

            HttpRequest req = new HttpRequest();
            req.setEndpoint(ENDPOINT);
            req.setMethod('POST');
            req.setHeader('Content-Type', 'application/json');
            req.setHeader('anthropic-version', API_VERSION);
            req.setTimeout(20000) //20 segundos, limite máximo do Salesforce.
            req.setBody(JSON.serialize(body));

            HttpResponse res = new Http().send(req);
            if(res.getStatusCode() != 200){
                //shortcut: só devolve o status, sem corpo, para não vazar detalhes internos da API.
                throw new CalloutException('Falha na IA (HTTP ' + res.getStatusCode() + ')');
            }
            return extractText(res.getBody());
    }

    @TestVisible
    private static String extractText(String json){
        /** Lê content[0].text da resposta JSON da messages API. */
        Object parsed = JSON.deserializeUntyped(json);
        Map<String, Object> parsedMap = (Map<String, Object>) parsed;
        List<Object> blocks = (List<Object>) parsedMap.get('content');
        if(blocks == null || blocks.isEmpty()){
            throw new CalloutException('Resposta da IA veio vazia.');
        }
        Map<String, Object> first = (Map<String, Object>) blocks[0];
        return (String) first.get('text');
>>>>>>> b2ff21f (Fix: Corrige indentação e isEmpty() em AiSummaryService)
    }
}