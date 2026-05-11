/**
 * Study Screen — main flashcard quiz experience.
 *
 * Features:
 *  - Gradient header section with card stats
 *  - Animated 3D flip card
 *  - Previous / Next navigation with gradient buttons
 *  - Show Answer button with gradient
 *  - Smooth slide transitions between cards
 *  - Empty state with prompt to add
 */

import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInLeft,
  SlideInRight,
  SlideOutLeft,
  SlideOutRight,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/EmptyState";
import { FlashCard } from "@/components/FlashCard";
import { useFlashcards } from "@/contexts/FlashcardContext";
import { useColors } from "@/hooks/useColors";

export default function StudyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === "dark";
  const router = useRouter();
  const { cards } = useFlashcards();

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [direction, setDirection] = useState<"next" | "prev">("next");

  // Reset index when cards array shrinks
  useEffect(() => {
    if (cards.length > 0 && currentIndex >= cards.length) {
      setCurrentIndex(0);
      setIsFlipped(false);
    }
  }, [cards.length]);

  const currentCard = cards[currentIndex];

  const handleFlip = useCallback(() => setIsFlipped((p) => !p), []);

  const handleShowAnswer = () => {
    if (!isFlipped) {
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setIsFlipped(true);
    }
  };

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setDirection("next");
      setCurrentIndex((i) => i + 1);
      setIsFlipped(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setDirection("prev");
      setCurrentIndex((i) => i - 1);
      setIsFlipped(false);
    }
  };

  // Web safe-area offsets
  const topPad = Platform.OS === "web" ? 67 : 0;
  const botPad = Platform.OS === "web" ? 34 : 0;

  if (cards.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <LinearGradient
          colors={isDark ? ["#1E1846", "#0D0B1E"] : ["#EDE8FF", "#F4F2FF"]}
          style={[styles.emptyHeaderGradient, { paddingTop: insets.top + topPad + 12 }]}
        >
          <View style={styles.emptyHeader}>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>Study</Text>
            <TouchableOpacity
              onPress={() => router.push("/add")}
              style={styles.addBtn}
              testID="add-card-button"
            >
              <LinearGradient
                colors={["#6C47FF", "#3B82F6"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.addBtnGradient}
              >
                <Ionicons name="add" size={22} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>
        <EmptyState
          title="No flashcards yet"
          subtitle="Add your first card to start studying"
          actionLabel="Add Flashcard"
          onAction={() => router.push("/add")}
          iconName="layers-outline"
        />
      </View>
    );
  }

  const progress = ((currentIndex + 1) / cards.length) * 100;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* ── Gradient header ── */}
      <LinearGradient
        colors={["#6C47FF", "#9B59F5", "#3B82F6"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.headerGradient, { paddingTop: insets.top + topPad + 8 }]}
      >
        {/* Title row */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Study</Text>
            <Text style={styles.headerSub}>
              {currentIndex + 1} of {cards.length} cards
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/add")}
            style={styles.addBtnLight}
            testID="add-card-button"
          >
            <Ionicons name="add" size={22} color="#6C47FF" />
          </TouchableOpacity>
        </View>

        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              { width: `${progress}%` as any },
            ]}
          />
        </View>
      </LinearGradient>

      {/* ── Card area ── */}
      <View style={styles.cardArea}>
        <Animated.View
          key={currentIndex}
          entering={
            direction === "next"
              ? SlideInRight.springify().damping(18)
              : SlideInLeft.springify().damping(18)
          }
          exiting={
            direction === "next"
              ? SlideOutLeft.springify().damping(18)
              : SlideOutRight.springify().damping(18)
          }
        >
          <FlashCard
            question={currentCard.question}
            answer={currentCard.answer}
            isFlipped={isFlipped}
            onFlip={handleFlip}
            index={currentIndex}
            total={cards.length}
          />
        </Animated.View>
      </View>

      {/* ── Controls ── */}
      <View style={[styles.controls, { paddingBottom: insets.bottom + botPad + 16 }]}>
        {/* Prev */}
        <TouchableOpacity
          onPress={handlePrev}
          disabled={currentIndex === 0}
          activeOpacity={0.7}
          style={[
            styles.navBtn,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: currentIndex === 0 ? 0.35 : 1,
              shadowColor: colors.primary,
            },
          ]}
          testID="prev-button"
        >
          <Ionicons name="chevron-back" size={22} color={colors.primary} />
        </TouchableOpacity>

        {/* Show Answer / Got it */}
        {!isFlipped ? (
          <TouchableOpacity
            onPress={handleShowAnswer}
            activeOpacity={0.85}
            style={styles.mainBtnWrap}
            testID="show-answer-button"
          >
            <LinearGradient
              colors={["#6C47FF", "#3B82F6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.mainBtn}
            >
              <Ionicons name="eye-outline" size={18} color="#fff" />
              <Text style={styles.mainBtnText}>Show Answer</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} style={styles.mainBtnWrap}>
            <TouchableOpacity
              onPress={handleFlip}
              activeOpacity={0.85}
              testID="got-it-button"
            >
              <LinearGradient
                colors={["#10B981", "#059669"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.mainBtn}
              >
                <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
                <Text style={styles.mainBtnText}>Got it!</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* Next */}
        <TouchableOpacity
          onPress={handleNext}
          disabled={currentIndex === cards.length - 1}
          activeOpacity={0.7}
          style={[
            styles.navBtn,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: currentIndex === cards.length - 1 ? 0.35 : 1,
              shadowColor: colors.primary,
            },
          ]}
          testID="next-button"
        >
          <Ionicons name="chevron-forward" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  emptyHeaderGradient: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  emptyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  headerSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
    marginTop: 2,
  },
  addBtnLight: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
  },
  addBtn: {
    borderRadius: 21,
    overflow: "hidden",
    shadowColor: "#6C47FF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  addBtnGradient: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  progressTrack: {
    height: 4,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: 4,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 2,
  },
  cardArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    paddingVertical: 8,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingTop: 8,
    gap: 14,
  },
  navBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  mainBtnWrap: {
    flex: 1,
    borderRadius: 27,
    overflow: "hidden",
    shadowColor: "#6C47FF",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },
  mainBtn: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 27,
  },
  mainBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
});
