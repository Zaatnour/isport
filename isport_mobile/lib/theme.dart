import 'package:flutter/material.dart';

// Mêmes couleurs que le site web
const base = Color(0xFFC7D1DD);
const blue = Color(0xFF0251B0);
const deep = Color(0xFF013A80);
const volt = Color(0xFFD1FF42);
const ink = Color(0xFF0A1F44);
const paper = Color(0xFFF4F7FB);
const rule = Color(0xFFB3C0D4);

OutlineInputBorder _border(Color c) => OutlineInputBorder(
  borderRadius: BorderRadius.circular(12),
  borderSide: BorderSide(color: c, width: 1.5),
);

final appTheme = ThemeData(
  colorScheme: ColorScheme.fromSeed(
    seedColor: blue,
  ).copyWith(primary: blue, onPrimary: paper, onSurface: ink),
  scaffoldBackgroundColor: base,
  appBarTheme: const AppBarTheme(
    backgroundColor: blue,
    foregroundColor: Colors.white,
    titleTextStyle: TextStyle(
      fontSize: 24,
      fontWeight: FontWeight.w900,
      fontStyle: FontStyle.italic,
    ),
  ),
  navigationBarTheme: NavigationBarThemeData(
    backgroundColor: blue,
    indicatorColor: volt,
    iconTheme: WidgetStateProperty.resolveWith(
      (s) =>
          IconThemeData(color: s.contains(WidgetState.selected) ? ink : paper),
    ),
    labelTextStyle: WidgetStateProperty.all(
      const TextStyle(color: paper, fontSize: 12),
    ),
  ),
  cardTheme: CardThemeData(
    color: paper,
    margin: const EdgeInsets.only(bottom: 14),
    clipBehavior: Clip.antiAlias,
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
  ),
  filledButtonTheme: FilledButtonThemeData(
    style: FilledButton.styleFrom(minimumSize: const Size(64, 46)),
  ),
  inputDecorationTheme: InputDecorationTheme(
    filled: true,
    fillColor: Colors.white,
    enabledBorder: _border(rule),
    focusedBorder: _border(blue),
    errorBorder: _border(Colors.red),
    focusedErrorBorder: _border(Colors.red),
  ),
);
