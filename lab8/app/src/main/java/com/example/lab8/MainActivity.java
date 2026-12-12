package com.example.lab8;

import androidx.appcompat.app.AppCompatActivity;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.RadioGroup;
import android.widget.TextView;
import android.widget.Toast;
import java.util.ArrayList;
import java.util.Locale;

public class MainActivity extends AppCompatActivity {

    private EditText etA, etB, etX;
    private CheckBox cbRound;
    private RadioGroup rgMode;
    private TextView tvResult;
    private Button btnCalculate, btnGoToActivity2;
    private double lastA = 1.0;
    private double lastB = 1.0;
    private double lastX = 0.0;
    private double lastY = 0.0;
    private boolean lastIsDeg = false;
    private final ArrayList<String> calcHistory = new ArrayList<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        etA = findViewById(R.id.etA);
        etB = findViewById(R.id.etB);
        etX = findViewById(R.id.etX);
        cbRound = findViewById(R.id.cbRound);
        rgMode = findViewById(R.id.rgMode);
        tvResult = findViewById(R.id.tvResult);
        btnCalculate = findViewById(R.id.btnCalculate);
        btnGoToActivity2 = findViewById(R.id.btnGoToActivity2);

        btnCalculate.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                calculateFunction();
            }
        });

        btnGoToActivity2.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(MainActivity.this, Activity2.class);
                intent.putExtra("a", lastA);
                intent.putExtra("b", lastB);
                intent.putExtra("x", lastX);
                intent.putExtra("y", lastY);
                intent.putExtra("isDeg", lastIsDeg);
                intent.putStringArrayListExtra("history", calcHistory);
                startActivity(intent);
            }
        });
    }

    private void calculateFunction() {
        String strA = etA.getText().toString().trim();
        String strB = etB.getText().toString().trim();
        String strX = etX.getText().toString().trim();

        if (strA.isEmpty() || strB.isEmpty() || strX.isEmpty()) {
            Toast.makeText(this, "Заполните все поля!", Toast.LENGTH_SHORT).show();
            return;
        }

        try {
            double a = Double.parseDouble(strA);
            double b = Double.parseDouble(strB);
            double x = Double.parseDouble(strX);

            if (a < 0 || b < 0 || x < 0) {
                Toast.makeText(this, "Внимание: введены отрицательные числа!", Toast.LENGTH_SHORT).show();
            }

            int selectedId = rgMode.getCheckedRadioButtonId();
            double angle = x;
            if (selectedId == R.id.rbDeg) {
                angle = Math.toRadians(x);
            }

            double result = (a * b) + (x * Math.sin(angle));
            lastA = a;
            lastB = b;
            lastX = x;
            lastY = result;
            lastIsDeg = (rgMode.getCheckedRadioButtonId() == R.id.rbDeg);

            if (cbRound.isChecked()) {
                result = Math.round(result * 100.0) / 100.0;
                lastA = a;
                lastB = b;
                lastX = x;
                lastY = result;
                lastIsDeg = (rgMode.getCheckedRadioButtonId() == R.id.rbDeg);
            }

            tvResult.setText("Результат: " + result);
            String mode = lastIsDeg ? "deg" : "rad";
            String entry = String.format(Locale.US,
                    "#%d: a=%.1f, b=%.1f, x=%.1f (%s) → y=%.3f",
                    calcHistory.size() + 1, lastA, lastB, lastX, mode, lastY);
            calcHistory.add(0, entry);

        } catch (NumberFormatException e) {
            Toast.makeText(this, "Ошибка формата числа!", Toast.LENGTH_SHORT).show();
        }
    }

}