package com.colorsort.odyssey;

import android.app.Application;
import com.google.android.gms.games.PlayGamesSdk;

public class MainApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        // Play Games Services v2: initialize the SDK once in Application.onCreate (per Google's
        // v1 -> v2 migration guide) so automatic sign-in starts before the first activity.
        // Non-fatal: without Play Services the game simply runs signed out.
        try {
            PlayGamesSdk.initialize(this);
        } catch (RuntimeException ignored) {
        }
    }
}
