import React, { useState, useEffect, useRef } from "react";
import { motion, useMotionValue, useTransform, useAnimation } from "framer-motion";

const Card = ({
    children,
    style,
    onVote,
    id,
    swipeDirection,
    drag,
    index,
    total,
    randomRotation,
    sensitivity,
    cardDimensions,
    sendToBackOnClick
}) => {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const rotateX = useTransform(y, [-100, 100], [60, -60]);
    const rotateY = useTransform(x, [-100, 100], [-60, 60]);
    const controls = useAnimation();

    // "Pop" out when clicking if sendToBackOnClick is true
    const handleClick = () => {
        if (sendToBackOnClick) {
            onVote(id, true); // Treating "vote" as "next card"
        }
    };

    // Simple drag logic (if needed in future)
    const isFront = index === total - 1;

    return (
        <motion.div
            style={{
                ...style,
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                x,
                y,
                zIndex: index + 1,
                // Using provided rotation sensitivity logic
                // For simplicity: Framer motion drag usually handles this well.
            }}
            drag={drag ? true : false}
            dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }} // Elastic drag
            dragElastic={0.6}
            whileTap={{ cursor: "grabbing" }}
            className={drag ? "card-rotate" : "card-rotate-disabled"}
            onClick={handleClick}
            initial={{ scale: 1 - (total - 1 - index) * 0.05, y: (total - 1 - index) * 10, rotate: (randomRotation ? (Math.random() - 0.5) * 10 : 0) }}
            animate={{
                scale: index === total - 1 ? 1 : 1 - (total - 1 - index) * 0.05,
                y: index === total - 1 ? 0 : (total - 1 - index) * 10,
                rotate: (index === total - 1 ? 0 : (randomRotation ? (Math.random() - 0.5) * 5 : 0)) // Just subtle jiggle for back cards
            }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
            <div className="card w-full h-full bg-white rounded-2xl shadow-xl overflow-hidden border-4 border-white">
                {children}
            </div>
        </motion.div>
    );
};


const Stack = ({
    randomRotation = false,
    sensitivity = 200,
    cardDimensions = { width: 208, height: 208 },
    cards = [],
    animationConfig = { stiffness: 260, damping: 20 },
    sendToBackOnClick = false
}) => {
    const [stack, setStack] = useState(cards);

    const moveToEnd = (index) => {
        setStack((currentStack) => {
            const newStack = [...currentStack];
            const [movedCard] = newStack.splice(index, 1);
            newStack.unshift(movedCard); // Move to the bottom of the pile
            return newStack;
        });
    };

    return (
        <div className="stack-container relative" style={{ width: cardDimensions.width, height: cardDimensions.height }}>
            {stack.map((item, index) => {
                return (
                    <Card
                        key={index}
                        index={index}
                        total={stack.length}
                        randomRotation={randomRotation}
                        sensitivity={sensitivity}
                        sendToBackOnClick={sendToBackOnClick}
                        drag={index === stack.length - 1} // Only top card draggable
                        onVote={() => moveToEnd(index)}
                        cardDimensions={cardDimensions}
                    >
                        {item}
                    </Card>
                );
            })}
        </div>
    );
};

export default Stack;
