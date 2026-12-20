package com.isport.common.security;

import java.util.regex.Pattern;

/** Règle des mots de passe (la même qu'à l'inscription) : 8 caractères minimum, une majuscule, un chiffre, un caractère spécial. */
public final class PasswordPolicy {

    private static final Pattern STRONG =
            Pattern.compile("^(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,100}$");

    private PasswordPolicy() {
    }

    public static boolean isStrong(String password) {
        return password != null && STRONG.matcher(password).matches();
    }
}
