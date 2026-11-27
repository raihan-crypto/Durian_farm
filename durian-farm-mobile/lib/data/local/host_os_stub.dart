enum HostOsKind {
  android,
  ios,
  desktop,
  web,
  unsupported,
}

HostOsKind detectHostOsKind() => HostOsKind.web;

String detectHostOsName() => 'web';
