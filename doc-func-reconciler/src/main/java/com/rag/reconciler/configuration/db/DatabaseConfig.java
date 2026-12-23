package com.rag.reconciler.configuration.db;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.postgresql.ds.PGSimpleDataSource;
import org.springframework.jdbc.core.simple.JdbcClient;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class DatabaseConfig {

    private static final JdbcClient JDBC_CLIENT = createJdbcClient();

    public static JdbcClient jdbcClient() {
        return JDBC_CLIENT;
    }

    private static JdbcClient createJdbcClient() {
        PGSimpleDataSource dataSource = new PGSimpleDataSource();
        dataSource.setUrl(System.getenv("DB_URL"));
        dataSource.setUser(System.getenv("DB_USER"));
        dataSource.setPassword(System.getenv("DB_PASSWORD"));
        return JdbcClient.create(dataSource);
    }
}
