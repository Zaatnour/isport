import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

/// Erreur renvoyée par le backend, ex. {"code": "EVENT_FULL"}
class ApiError implements Exception {
  ApiError(this.status, this.data);
  final int status;
  final Map<String, dynamic> data;
  String get code => data['code']?.toString() ?? '';
}

class Api {
  // 10.0.2.2 = votre PC vu depuis l'émulateur Android.
  // Autre cas : flutter run --dart-define=API_URL=http://IP_DU_PC:8080/api
  static const url = String.fromEnvironment(
    'API_URL',
    defaultValue: 'http://10.0.2.2:8080/api',
  );

  static final navigatorKey = GlobalKey<NavigatorState>();
  static final loggedIn = ValueNotifier<bool>(false);
  static String? _token;

  /// Adresse complète d'un fichier du serveur (photo de profil)
  static String fileUrl(String path) => '${Uri.parse(url).origin}$path';

  static Future<void> loadToken() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString('token');
    loggedIn.value = _token != null;
  }

  static Future<void> saveToken(String token) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('token', token);
    _token = token;
    loggedIn.value = true;
  }

  static Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');
    _token = null;
    navigatorKey.currentState?.popUntil((route) => route.isFirst);
    loggedIn.value = false;
  }

  static Map<String, String> get _auth =>
      _token == null ? {} : {'Authorization': 'Bearer $_token'};

  static Future<dynamic> get(String path) => _send('GET', path);
  static Future<dynamic> post(String path, [Object? body]) =>
      _send('POST', path, body);
  static Future<dynamic> put(String path, Object body) =>
      _send('PUT', path, body);
  static Future<dynamic> patch(String path, [Object? body]) =>
      _send('PATCH', path, body);

  static Future<dynamic> _send(
    String method,
    String path, [
    Object? body,
  ]) async {
    final request = http.Request(method, Uri.parse('$url$path'));
    // Connexion et inscription : on n'envoie pas d'ancien token
    if (!path.startsWith('/auth/')) request.headers.addAll(_auth);
    if (body != null) {
      request.headers['Content-Type'] = 'application/json';
      request.body = jsonEncode(body);
    }
    return _read(request, path);
  }

  static Future<void> uploadPhoto(String filePath) async {
    const path = '/profile/me/photo';
    final request = http.MultipartRequest('POST', Uri.parse('$url$path'))
      ..headers.addAll(_auth)
      ..files.add(await http.MultipartFile.fromPath('photo', filePath));
    await _read(request, path);
  }

  static Future<dynamic> _read(http.BaseRequest request, String path) async {
    const limit = Duration(seconds: 15);
    final response = await http.Response.fromStream(
      await request.send().timeout(limit),
    ).timeout(limit);
    dynamic data;
    try {
      data = jsonDecode(utf8.decode(response.bodyBytes));
    } catch (_) {
      data = null; // réponse vide
    }
    if (response.statusCode >= 400) {
      if (response.statusCode == 401 && !path.startsWith('/auth/')) {
        await logout(); // session expirée
      }
      throw ApiError(
        response.statusCode,
        data is Map<String, dynamic> ? data : <String, dynamic>{},
      );
    }
    return data;
  }
}

/// Message en français à afficher pour une erreur
String errorText(Object error) {
  if (error is! ApiError) return 'Le serveur ne répond pas.';
  const messages = {
    'EVENT_FULL': 'Cet événement est complet.',
    'ALREADY_REGISTERED': 'Vous êtes déjà inscrit à cet événement.',
    'ALREADY_ORGANIZER': 'Vous organisez cet événement.',
    'EVENT_CANCELLED': 'Cet événement a été annulé.',
    'EVENT_PAST': 'La date de cet événement est dépassée.',
    'EVENT_IN_THE_PAST': 'Choisissez une date et une heure futures.',
    'NOT_REGISTERED': 'Vous ne participez pas à cet événement.',
    'EMAIL_ALREADY_USED': 'Cet e-mail est déjà utilisé.',
    'USERNAME_ALREADY_USED': 'Cet identifiant est déjà utilisé.',
    'SAME_PASSWORD': 'Le nouveau mot de passe doit être différent.',
    'INVALID_IMAGE': 'Format accepté : JPEG, PNG, GIF ou WebP.',
  };
  if (messages.containsKey(error.code)) return messages[error.code]!;
  final fields = error.data['errors'];
  if (fields is Map && fields.isNotEmpty) return fields.values.first.toString();
  if (error.status == 401) return 'Votre session a expiré.';
  if (error.status == 413) return "L'image ne doit pas dépasser 5 Mo.";
  return 'Une erreur est survenue. Veuillez réessayer.';
}
