import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { reportMobileError } from "@/lib/telemetry";

interface State {
  hasError: boolean;
}

export class MobileErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    reportMobileError(error?.message || "Render crash", info?.componentStack || error?.stack);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <View style={styles.wrap}>
        <Text style={styles.title}>Beklenmeyen bir hata oluştu / Unexpected Error</Text>
        <Text style={styles.body}>
          Kayıtlı hesaplamalarınız güvende. Devam etmek için ekranı yenileyin.
        </Text>
        <Pressable
          onPress={() => this.setState({ hasError: false })}
          style={styles.btn}
        >
          <Text style={styles.btnText}>Yeniden Dene / Retry</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#0B1F3A",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 10,
  },
  body: {
    color: "#CBD5E1",
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 20,
  },
  btn: {
    backgroundColor: "#10B981",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
  },
  btnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
});
