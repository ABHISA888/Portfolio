'use client';
import React, { useState } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";

const Card = ({
    item,
    index,
    total,
    onMoveToEnd,
    cardDimensions,
    randomRotation
}) => {
    const [isExit, setIsExit] = useState(false);

    // Position in stack: 0 is back, total-1 is front
    const reverseIndex = total - 1 - index;

    const x = useMotionValue(0);
    const y = useMotionValue(0);

    // 3D Tilt Logic
    const rotateX = useTransform(y, [-100, 100], [15, -15]);
    const rotateY = useTransform(x, [-100, 100], [-15, 15]);
    const flyRotation = useTransform(x, [-200, 200], [-45, 45]);

    const handleDragEnd = (event, info) => {
        if (Math.abs(info.offset.x) > 120 || Math.abs(info.offset.y) > 120) {
            setIsExit(true);
            setTimeout(() => {
                onMoveToEnd();
                setIsExit(false);
            }, 300);
        }
    };

    return (
        <motion.div
            style={{
                position: "absolute",
                width: cardDimensions.width,
                height: cardDimensions.height,
                zIndex: index,
                x,
                y,
                rotateX: index === total - 1 ? rotateX : 0,
                rotateY: index === total - 1 ? rotateY : 0,
                rotateZ: index === total - 1 ? flyRotation : (randomRotation ? (index % 2 === 0 ? 3 : -3) : 0),
                perspective: 1000,
            }}
            animate={isExit ? {
                x: 600,
                opacity: 0,
                scale: 0.3,
                rotateZ: 45,
                transition: { duration: 0.4, ease: "circIn" }
            } : {
                x: 0,
                opacity: 1,
                scale: 1 - reverseIndex * 0.06,
                y: reverseIndex * -12,
                transition: { type: "spring", stiffness: 400, damping: 25 }
            }}
            drag={index === total - 1} // Only top card draggable
            dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
            onDragEnd={handleDragEnd}
            whileTap={{ scale: 1.1, cursor: "grabbing" }}
            className="cursor-grab active:cursor-grabbing"
        >
            <motion.div
                className="w-full h-full bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden border-4 border-white relative group"
                onClick={() => {
                    if (index === total - 1) {
                        setIsExit(true);
                        setTimeout(() => {
                            onMoveToEnd();
                            setIsExit(false);
                        }, 300);
                    }
                }}
            >
                {/* Glossy Overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="w-full h-full relative z-10">
                    {item}
                </div>

                {/* Shimmer Effect */}
                <motion.div
                    className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full"
                    animate={{ x: ["100%", "-100%"] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear", delay: index * 0.5 }}
                />
            </motion.div>
        </motion.div>
    );
};

const Stack = ({
    cards = [],
    cardDimensions = { width: 300, height: 250 },
    randomRotation = true
}) => {
    // Generate deterministic IDs for cards cleanly across mounts
    const [stack, setStack] = useState(() =>
        cards.map((content, i) => ({ id: `card-${i}`, content }))
    );

    const moveToEnd = () => {
        setStack((prev) => {
            const newStack = [...prev];
            const topCard = newStack.pop();
            newStack.unshift(topCard);
            return newStack;
        });
    };

    return (
        <div
            className="relative flex items-center justify-center p-4 sm:p-8 max-w-full"
            style={{ width: cardDimensions.width, height: cardDimensions.height + 48 }}
        >
            <AnimatePresence>
                {stack.map((card, index) => (
                    <Card
                        key={card.id}
                        item={card.content}
                        index={index}
                        total={stack.length}
                        onMoveToEnd={moveToEnd}
                        cardDimensions={cardDimensions}
                        randomRotation={randomRotation}
                    />
                ))}
            </AnimatePresence>
        </div>
    );
};

export default Stack;
