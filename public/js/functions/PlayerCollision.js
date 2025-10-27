export function PlayerCollision(player1, player2) {
    if (player1.color != player2.color) {
        // Calculate the distance between the circles
        const dx = player2.position.x - player1.position.x;
        const dy = player2.position.y - player1.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Check if a collision has occurred
        if (distance < player1.radius + player2.radius) {
            // Prevent circles from sticking together
            const overlap = (player1.radius + player2.radius) - distance;
            const correctionX = (overlap / 2) * (dx / distance);
            const correctionY = (overlap / 2) * (dy / distance);

            player1.position.x -= correctionX;
            player1.position.y -= correctionY;
            player2.position.x += correctionX;
            player2.position.y += correctionY;

            // The collision normal is the vector connecting the centers
            const normalX = dx / distance;
            const normalY = dy / distance;

            // Calculate the relative velocity
            const relativeVelocityX = player2.velocity.x - player1.velocity.x;
            const relativeVelocityY = player2.velocity.y - player1.velocity.y;

            // Calculate the velocity component along the normal
            const speedAlongNormal = relativeVelocityX * normalX + relativeVelocityY * normalY;

            // If objects are moving away from each other, do not resolve collision
            if (speedAlongNormal > 0) return;

            // Since masses are equal, they simply swap velocities along the normal
            // The impulse is calculated with the equal-mass formula
            const impulse = -2 * speedAlongNormal;

            player1.velocity.x += impulse * normalX;
            player1.velocity.y += impulse * normalY;
            player2.velocity.x -= impulse * normalX;
            player2.velocity.y -= impulse * normalY;
        }
    }
}

