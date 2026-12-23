package com.rag.ingestion.configuration.bus;

import java.time.Duration;

import com.azure.identity.DefaultAzureCredentialBuilder;
import com.azure.messaging.servicebus.ServiceBusClientBuilder;
import com.azure.messaging.servicebus.ServiceBusProcessorClient;
import com.azure.messaging.servicebus.models.ServiceBusReceiveMode;
import com.rag.ingestion.messaging.consumer.DocumentMessageHandler;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class ServiceBusClientConfiguration {

    @Bean
    public ServiceBusClientBuilder serviceBusClientBuilder(
            @Value("${azure.servicebus.namespace}") String namespace) {
        return new ServiceBusClientBuilder()
                .fullyQualifiedNamespace(namespace)
                .credential( new DefaultAzureCredentialBuilder().build());
    }

    @Bean(initMethod = "start", destroyMethod = "close")
    public ServiceBusProcessorClient serviceBusProcessorClient(
            ServiceBusClientBuilder builder,
            @Value("${azure.servicebus.queue}") String queue,
            DocumentMessageHandler handler
    ) {
        return builder.processor()
                .queueName(queue)
                .receiveMode(ServiceBusReceiveMode.PEEK_LOCK)
                .disableAutoComplete()
                .maxConcurrentCalls(1)
                .prefetchCount(0)
                .maxAutoLockRenewDuration(Duration.ofMinutes(30))
                .processMessage(handler::onMessage)
                .processError(handler::onError)
                .buildProcessorClient();
    }
}