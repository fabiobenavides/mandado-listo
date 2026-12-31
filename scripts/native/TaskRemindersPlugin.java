package dev.fabesa.mandadolisto;
import android.Manifest;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.PermissionState;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.ArrayDeque;

@CapacitorPlugin(name="TaskReminders",permissions={@Permission(alias="notifications",strings={Manifest.permission.POST_NOTIFICATIONS})})
public class TaskRemindersPlugin extends Plugin {
 static final ArrayDeque<String> opens=new ArrayDeque<>();
 static boolean capture(Intent intent){
  if(intent==null||!TaskReminderReceiver.OPEN.equals(intent.getAction()))return false;
  Uri uri=intent.getData();if(uri==null||!"mandado-reminder".equals(uri.getScheme())||!"task".equals(uri.getHost()))return false;
  String id=uri.getLastPathSegment();if(!TaskReminderReceiver.validId(id))return false;
  synchronized(opens){if(opens.size()>=16)opens.removeFirst();opens.addLast(id);}return true;
 }
 @Override protected void handleOnNewIntent(Intent intent){if(capture(intent))notifyListeners("open",new JSObject());}
 @PluginMethod public void takeOpen(PluginCall call){JSObject result=new JSObject();synchronized(opens){String id=opens.pollFirst();if(id!=null)result.put("id",id);}call.resolve(result);}
 void result(PluginCall call){JSObject response=new JSObject();response.put("enabled",TaskReminderReceiver.enabled(getContext()));call.resolve(response);}
 @PluginMethod public void enable(PluginCall call){TaskReminderReceiver.channel(getContext());if(Build.VERSION.SDK_INT>=33&&getPermissionState("notifications")!=PermissionState.GRANTED)requestPermissionForAlias("notifications",call,"afterPermission");else result(call);}
 @PermissionCallback private void afterPermission(PluginCall call){result(call);}
 @PluginMethod public void sync(PluginCall call){try{TaskReminderReceiver.sync(getContext(),call.getArray("reminders"),call.getString("language"));result(call);}catch(Exception e){call.reject("Could not sync local reminders");}}
}
