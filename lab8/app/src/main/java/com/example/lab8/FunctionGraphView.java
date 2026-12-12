package com.example.lab8;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.util.AttributeSet;
import android.view.View;

public class FunctionGraphView extends View {

    private double a = 1.0;
    private double b = 1.0;
    private boolean isDeg = false;
    private double xRange = 6.28; // [-xRange; +xRange]

    private final Paint axisPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint curvePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint bgPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Path curvePath = new Path();

    public FunctionGraphView(Context context) {
        super(context);
        init();
    }

    public FunctionGraphView(Context context, AttributeSet attrs) {
        super(context, attrs);
        init();
    }

    private void init() {
        bgPaint.setColor(Color.parseColor("#FAFAFA"));
        bgPaint.setStyle(Paint.Style.FILL);

        axisPaint.setColor(Color.parseColor("#888888"));
        axisPaint.setStrokeWidth(2f);
        axisPaint.setStyle(Paint.Style.STROKE);

        curvePaint.setColor(Color.parseColor("#1E60E8"));
        curvePaint.setStrokeWidth(5f);
        curvePaint.setStyle(Paint.Style.STROKE);
    }

    public void setFunctionParams(double a, double b, boolean isDeg) {
        this.a = a;
        this.b = b;
        this.isDeg = isDeg;
        invalidate();
    }

    public void setXRange(double xRange) {
        this.xRange = Math.max(1.0, xRange);
        invalidate();
    }

    public double getXRange() {
        return xRange;
    }

    private double evalY(double x) {
        double angle = isDeg ? Math.toRadians(x) : x;
        return (a * b) + (x * Math.sin(angle));
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);

        int w = getWidth();
        int h = getHeight();
        if (w <= 0 || h <= 0) return;

        // Фон
        canvas.drawRect(0, 0, w, h, bgPaint);

        // Определяем вертикальный масштаб по выборке точек
        double minY = Double.POSITIVE_INFINITY;
        double maxY = Double.NEGATIVE_INFINITY;
        int steps = 200;

        for (int i = 0; i <= steps; i++) {
            double x = -xRange + (2.0 * xRange * i) / steps;
            double y = evalY(x);
            if (!Double.isNaN(y) && !Double.isInfinite(y)) {
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }

        if (minY == Double.POSITIVE_INFINITY || maxY == Double.NEGATIVE_INFINITY) {
            minY = -10;
            maxY = 10;
        }
        if (Math.abs(maxY - minY) < 1e-6) {
            minY -= 1;
            maxY += 1;
        }

        double padY = (maxY - minY) * 0.15;
        minY -= padY;
        maxY += padY;

        // Оси X=0 и Y=0, если попадают в область
        if (minY <= 0 && maxY >= 0) {
            float zeroY = (float) (h - ((0.0 - minY) / (maxY - minY)) * h);
            canvas.drawLine(0, zeroY, w, zeroY, axisPaint);
        }
        float zeroX = (float) ((0.0 - (-xRange)) / (2.0 * xRange) * w);
        if (zeroX >= 0 && zeroX <= w) {
            canvas.drawLine(zeroX, 0, zeroX, h, axisPaint);
        }

        // Кривая функции y = a*b + x*sin(x)
        curvePath.reset();
        boolean started = false;
        for (int i = 0; i <= steps; i++) {
            double x = -xRange + (2.0 * xRange * i) / steps;
            double y = evalY(x);
            if (Double.isNaN(y) || Double.isInfinite(y)) {
                started = false;
                continue;
            }

            float px = (float) (((x - (-xRange)) / (2.0 * xRange)) * w);
            float py = (float) (h - ((y - minY) / (maxY - minY)) * h);

            if (!started) {
                curvePath.moveTo(px, py);
                started = true;
            } else {
                curvePath.lineTo(px, py);
            }
        }

        canvas.drawPath(curvePath, curvePaint);
    }
}