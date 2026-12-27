package com.rag.ingestion.configuration.bus;

import com.azure.messaging.servicebus.models.ServiceBusReceiveMode;
import com.azure.spring.messaging.ConsumerIdentifier;
import com.azure.spring.messaging.PropertiesSupplier;
import com.azure.spring.messaging.servicebus.core.properties.ProcessorProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;

/** Settings for every @ServiceBusListener. The connection comes from spring.cloud.azure.servicebus. */
@Configuration(proxyBeanMethods = false)
public class ServiceBusClientConfiguration {

    @Bean
    public PropertiesSupplier<ConsumerIdentifier, ProcessorProperties> serviceBusListenerProperties() {
        ProcessorProperties properties = new ProcessorProperties();
        properties.setReceiveMode(ServiceBusReceiveMode.PEEK_LOCK);
        properties.setAutoComplete(false);
        properties.setPrefetchCount(0);
        properties.setMaxAutoLockRenewDuration(Duration.ofMinutes(30));
        return queue -> properties;
    }
}
