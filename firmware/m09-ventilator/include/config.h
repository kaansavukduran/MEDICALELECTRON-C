#pragma once
// Yalnız düşük basınçlı masaüstü test balonu ve açık tahliye hattı.
constexpr int FAN_PIN = 25, RUN_PIN = 27, MODE_PIN = 14, ALARM_PIN = 26;
constexpr int PRESSURE_SDA = 21, PRESSURE_SCL = 22, FLOW_SDA = 32, FLOW_SCL = 33;
constexpr float LIMIT_PA = 150, TARGET_PA = 90, FLOW_ML_S = 80;
constexpr float FLOW_RESISTANCE = 0.30f;  // Pa/(mL/s), düzenekte kalibre edilir
