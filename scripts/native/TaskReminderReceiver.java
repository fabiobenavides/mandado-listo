package dev.fabesa.mandadolisto;
import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Iterator;

public class TaskReminderReceiver extends BroadcastReceiver {
 static final String OPEN="dev.fabesa.mandadolisto.OPEN_REMINDER", FIRE="dev.fabesa.mandadolisto.FIRE_REMINDER", CHANNEL="task_reminders";
 static final Object LOCK=new Object();
 static boolean validId(String id){return id!=null&&id.matches("[A-Za-z0-9_-]{1,128}");}
 static SharedPreferences prefs(Context c){return c.getSharedPreferences("task_reminders_v1",Context.MODE_PRIVATE);}
 static JSONObject read(Context c)throws Exception{return new JSONObject(prefs(c).getString("entries","{}"));}
 static NotificationManager manager(Context c){return c.getSystemService(NotificationManager.class);}
 static void channel(Context c){NotificationManager m=manager(c);if(m!=null)m.createNotificationChannel(new NotificationChannel(CHANNEL,"Recordatorios / Reminders",NotificationManager.IMPORTANCE_DEFAULT));}
 static boolean enabled(Context c){NotificationManager m=manager(c);return m!=null&&m.areNotificationsEnabled()&&(Build.VERSION.SDK_INT<33||c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED)&&(m.getNotificationChannel(CHANNEL)==null||m.getNotificationChannel(CHANNEL).getImportance()!=NotificationManager.IMPORTANCE_NONE);}
 static long at(JSONObject e)throws Exception{return LocalDateTime.parse(e.getString("date")+"T"+e.getString("time")).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli();}
 static void persist(Context c,JSONObject records,String language){if(!prefs(c).edit().putString("entries",records.toString()).putString("language",language).commit())throw new IllegalStateException("Schedule storage failed");}
 static void rearm(Context c,JSONObject records)throws Exception{
  AlarmManager m=c.getSystemService(AlarmManager.class);if(m==null)throw new IllegalStateException("Alarm unavailable");
  long next=Long.MAX_VALUE;for(Iterator<String> i=records.keys();i.hasNext();){JSONObject e=records.getJSONObject(i.next());if(!e.getBoolean("fired"))next=Math.min(next,at(e));}
  PendingIntent pi=PendingIntent.getBroadcast(c,0,new Intent(c,TaskReminderReceiver.class).setAction(FIRE),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  if(next==Long.MAX_VALUE)m.cancel(pi);else m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,Math.max(System.currentTimeMillis(),next),pi);
 }
 static void sync(Context c,JSONArray plan,String language)throws Exception{
  if(plan==null||plan.length()>20000||!("es".equals(language)||"en".equals(language)))throw new IllegalArgumentException("Invalid schedule");
  synchronized(LOCK){
   JSONObject previous=read(c),next=new JSONObject();
   long now=System.currentTimeMillis();
   for(int i=0;i<plan.length();i++){
    JSONObject entry=plan.getJSONObject(i);String id=entry.getString("id"),date=entry.getString("date"),time=entry.getString("time");
    if(!validId(id)||next.has(id)||!date.matches("\\d{4}-\\d{2}-\\d{2}")||!time.matches("\\d{2}:\\d{2}"))throw new IllegalArgumentException("Invalid reminder");
    JSONObject old=previous.optJSONObject(id),record=new JSONObject().put("date",date).put("time",time);
    long when=at(record);boolean same=old!=null&&date.equals(old.getString("date"))&&time.equals(old.getString("time"));
    next.put(id,record.put("fired",same?old.getBoolean("fired"):when<=now));
   }
   persist(c,next,language);
   NotificationManager m=manager(c);
   for(Iterator<String> i=previous.keys();i.hasNext();){String id=i.next();JSONObject old=previous.getJSONObject(id),after=next.optJSONObject(id);if(m!=null&&(after==null||!old.getString("date").equals(after.getString("date"))||!old.getString("time").equals(after.getString("time"))))m.cancel(id,1);}
   channel(c);rearm(c,next);
  }
 }
 static void post(Context c,String id,String language){
  if(!enabled(c))return;boolean en="en".equals(language);
  Intent open=new Intent(c,MainActivity.class).setAction(OPEN).setData(Uri.parse("mandado-reminder://task/"+id)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_SINGLE_TOP);
  PendingIntent tap=PendingIntent.getActivity(c,0,open,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  Notification n=new Notification.Builder(c,CHANNEL).setSmallIcon(android.R.drawable.ic_popup_reminder).setContentTitle(en?"Ready List":"Mandado Listo").setContentText(en?"A reminder is due. Tap to open.":"Tenés un recordatorio pendiente. Tocá para abrir.").setContentIntent(tap).setAutoCancel(true).setVisibility(Notification.VISIBILITY_PRIVATE).setCategory(Notification.CATEGORY_REMINDER).build();
  try{manager(c).notify(id,1,n);}catch(SecurityException ignored){}
 }
 @Override public void onReceive(Context c,Intent intent){
  if(intent==null)return;String action=intent.getAction();
  if(!FIRE.equals(action)&&!Intent.ACTION_BOOT_COMPLETED.equals(action)&&!Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)&&!Intent.ACTION_TIME_CHANGED.equals(action)&&!Intent.ACTION_TIMEZONE_CHANGED.equals(action))return;
  synchronized(LOCK){try{
   JSONObject records=read(c);String language=prefs(c).getString("language","es");long now=System.currentTimeMillis();JSONArray due=new JSONArray();
   for(Iterator<String> i=records.keys();i.hasNext();){String id=i.next();JSONObject e=records.getJSONObject(id);if(!e.getBoolean("fired")&&at(e)<=now){e.put("fired",true);due.put(id);}}
   persist(c,records,language);channel(c);rearm(c,records);
   for(int i=0;i<due.length();i++)post(c,due.getString(i),language);
  }catch(Exception ignored){/* Reconcile next app launch; never log private data. */}}
 }
}
