package com.autoprime.service;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.springframework.http.HttpMethod.POST;

class WhatsAppNotificationServiceTest {

    @Test
    void envoieUnModeleApprouveAvecLesVariablesAttenues() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer serveur = MockRestServiceServer.bindTo(builder).build();
        WhatsAppConfigurationService configuration = mock(WhatsAppConfigurationService.class);
        when(configuration.obtenirParametresActifs()).thenReturn(new WhatsAppConfigurationService.ParametresActifs(
                false, "123456789012345", "22370000000", "autoprime_nouveau_contact", "fr", "jeton-test"));
        WhatsAppNotificationService service = new WhatsAppNotificationService(configuration, builder.build(), "v23.0");

        serveur.expect(requestTo("https://graph.facebook.com/v23.0/123456789012345/messages"))
                .andExpect(method(POST))
                .andExpect(header("Authorization", "Bearer jeton-test"))
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(content().json("""
                        {
                          "messaging_product": "whatsapp",
                          "to": "22370000000",
                          "type": "template",
                          "template": {
                            "name": "autoprime_nouveau_contact",
                            "language": {"code": "fr"},
                            "components": [{
                              "type": "body",
                              "parameters": [
                                {"type": "text", "text": "Test AutoPrime"},
                                {"type": "text", "text": "22370000000"},
                                {"type": "text", "text": "Test de configuration WhatsApp"}
                              ]
                            }]
                          }
                        }
                        """))
                .andRespond(withSuccess("{\"messages\":[{\"id\":\"wamid.test\"}]}", MediaType.APPLICATION_JSON));

        service.envoyerTest();

        serveur.verify();
    }
}
