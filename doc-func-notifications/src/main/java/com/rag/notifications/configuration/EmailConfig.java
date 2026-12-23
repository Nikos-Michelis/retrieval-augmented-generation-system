package com.rag.notifications.configuration;

import com.azure.communication.email.EmailClient;
import com.azure.communication.email.EmailClientBuilder;
import com.azure.identity.DefaultAzureCredentialBuilder;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class EmailConfig {

    private static final EmailClient CLIENT = createClient();

    public static EmailClient emailClient() {
        return CLIENT;
    }

    private static EmailClient createClient() {
        return new EmailClientBuilder()
                .endpoint(System.getenv("COMMUNICATION_ENDPOINT"))
                .credential(new DefaultAzureCredentialBuilder().build())
                .buildClient();
    }
}
