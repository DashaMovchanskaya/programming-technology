package com.example.lab8;

import androidx.appcompat.app.AppCompatActivity;

import android.os.Bundle;
import android.view.GestureDetector;
import android.view.MotionEvent;
import android.view.View;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.ListView;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import java.util.ArrayList;
import java.util.Locale;

public class Activity2 extends AppCompatActivity {

    private Spinner spinnerRange;
    private FunctionGraphView graphView;
    private ImageView ivStatus;
    private TextView tvSummary, tvGestureHint;
    private Button btnPlayAnim;
    private ListView lvHistory;

    private ArrayAdapter<String> historyAdapter;
    private GestureDetector gestureDetector;

    private final double[] ranges = {3.14, 6.28, 10.0, 20.0};

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_2);

        spinnerRange = findViewById(R.id.spinnerRange);
        graphView = findViewById(R.id.graphView);
        ivStatus = findViewById(R.id.ivStatus);
        tvSummary = findViewById(R.id.tvSummary);
        tvGestureHint = findViewById(R.id.tvGestureHint);
        btnPlayAnim = findViewById(R.id.btnPlayAnim);
        lvHistory = findViewById(R.id.lvHistory);

        double a = getIntent().getDoubleExtra("a", 1.0);
        double b = getIntent().getDoubleExtra("b", 1.0);
        double x = getIntent().getDoubleExtra("x", 0.0);
        double y = getIntent().getDoubleExtra("y", 0.0);
        boolean isDeg = getIntent().getBooleanExtra("isDeg", false);

        String modeLabel = isDeg ? "град." : "рад.";
        tvSummary.setText(String.format(Locale.US,
                "a=%.2f, b=%.2f, x=%.2f (%s) → y = %.4f", a, b, x, modeLabel, y));

        if (y > 0) {
            ivStatus.setImageResource(android.R.drawable.presence_online);
        } else if (y < 0) {
            ivStatus.setImageResource(android.R.drawable.presence_busy);
        } else {
            ivStatus.setImageResource(android.R.drawable.presence_away);
        }

        graphView.setFunctionParams(a, b, isDeg);

        String[] rangeLabels = {"[-π; π]", "[-2π; 2π]", "[-10; 10]", "[-20; 20]"};
        ArrayAdapter<String> spinnerAdapter = new ArrayAdapter<>(
                this, android.R.layout.simple_spinner_item, rangeLabels);
        spinnerAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerRange.setAdapter(spinnerAdapter);
        spinnerRange.setSelection(1); // по умолчанию [-2π; 2π]

        spinnerRange.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                graphView.setXRange(ranges[position]);
            }

            @Override
            public void onNothingSelected(AdapterView<?> parent) { }
        });

        ArrayList<String> receivedHistory = getIntent().getStringArrayListExtra("history");
        if (receivedHistory == null) {
            receivedHistory = new ArrayList<>();
        }
        if (receivedHistory.isEmpty()) {
            receivedHistory.add("Пока нет выполненных расчётов на главном экране");
        }

        final ArrayList<String> historyListForClick = receivedHistory;
        historyAdapter = new ArrayAdapter<>(
                this, android.R.layout.simple_list_item_1, historyListForClick);
        lvHistory.setAdapter(historyAdapter);

        lvHistory.setOnItemClickListener(new AdapterView.OnItemClickListener() {
            @Override
            public void onItemClick(AdapterView<?> parent, View view, int position, long id) {
                Toast.makeText(Activity2.this, historyListForClick.get(position), Toast.LENGTH_SHORT).show();
            }
        });

        btnPlayAnim.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                playGraphAnimation();
            }
        });

        gestureDetector = new GestureDetector(this, new GestureDetector.SimpleOnGestureListener() {
            private static final int SWIPE_THRESHOLD = 100;
            private static final int SWIPE_VELOCITY_THRESHOLD = 100;

            @Override
            public boolean onDoubleTap(MotionEvent e) {
                playGraphAnimation();
                tvGestureHint.setText("Жест: двойной тап → запущена анимация");
                return true;
            }

            @Override
            public boolean onFling(MotionEvent e1, MotionEvent e2, float velocityX, float velocityY) {
                if (e1 == null || e2 == null) return false;
                float diffX = e2.getX() - e1.getX();
                float diffY = e2.getY() - e1.getY();

                if (Math.abs(diffX) > Math.abs(diffY)
                        && Math.abs(diffX) > SWIPE_THRESHOLD
                        && Math.abs(velocityX) > SWIPE_VELOCITY_THRESHOLD) {

                    int currentPos = spinnerRange.getSelectedItemPosition();
                    if (diffX < 0 && currentPos < ranges.length - 1) {
                        spinnerRange.setSelection(currentPos + 1);
                        tvGestureHint.setText("Жест: свайп влево → диапазон расширен");
                    } else if (diffX > 0 && currentPos > 0) {
                        spinnerRange.setSelection(currentPos - 1);
                        tvGestureHint.setText("Жест: свайп вправо → диапазон сужен");
                    }
                    return true;
                }
                return false;
            }
        });

        graphView.setOnTouchListener(new View.OnTouchListener() {
            @Override
            public boolean onTouch(View v, MotionEvent event) {
                gestureDetector.onTouchEvent(event);
                return true;
            }
        });
    }

    private void playGraphAnimation() {
        Animation anim = AnimationUtils.loadAnimation(this, android.R.anim.slide_in_left);
        anim.setDuration(500);
        graphView.startAnimation(anim);
        ivStatus.startAnimation(AnimationUtils.loadAnimation(this, android.R.anim.fade_in));
    }
}