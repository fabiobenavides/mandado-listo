package dev.fabesa.mandadolisto;
import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
 @Override protected void onCreate(Bundle state){registerPlugin(TaskRemindersPlugin.class);if(TaskRemindersPlugin.capture(getIntent()))setIntent(new Intent(this,MainActivity.class).setAction(Intent.ACTION_MAIN));super.onCreate(state);}
 @Override protected void onNewIntent(Intent intent){super.onNewIntent(intent);if(intent!=null&&TaskReminderReceiver.OPEN.equals(intent.getAction()))setIntent(new Intent(this,MainActivity.class).setAction(Intent.ACTION_MAIN));}
}
