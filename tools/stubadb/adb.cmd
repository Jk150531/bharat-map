@echo off
if "%1"=="devices" goto devices
if "%1"=="mdns" exit /b 0
if "%1"=="-s" goto withserial
exit /b 0
:devices
echo List of devices attached
echo 21051182C              device product:nabu model:2304FPN6DC device:nabu transport_id:1
exit /b 0
:withserial
if "%3"=="shell" goto shell
if "%3"=="pull" goto pull
if "%3"=="exec-out" goto shot
exit /b 0
:shell
if "%4"=="getprop" goto getprop
if "%4"=="uiautomator" ( echo UI hierchary dumped to: /sdcard/bharat_ui.xml & exit /b 0 )
echo Starting: Intent { act=android.intent.action.VIEW }
exit /b 0
:getprop
if "%5"=="ro.product.model" echo 2304FPN6DC
if "%5"=="ro.product.device" echo nabu
if "%5"=="ro.build.version.release" echo 13
exit /b 0
:pull
copy /y "D:\Tools\bharat\stubadb\ui_fixture.xml" "%5" >nul
exit /b 0
:shot
echo STUBPNG
exit /b 0
