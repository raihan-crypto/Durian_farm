import 'dart:io' show Platform;

import 'host_os_stub.dart';

export 'host_os_stub.dart' show HostOsKind;

HostOsKind detectHostOsKind() {
  if (Platform.isAndroid) return HostOsKind.android;
  if (Platform.isIOS) return HostOsKind.ios;
  if (Platform.isLinux || Platform.isMacOS || Platform.isWindows) {
    return HostOsKind.desktop;
  }
  return HostOsKind.unsupported;
}

String detectHostOsName() => Platform.operatingSystem;
